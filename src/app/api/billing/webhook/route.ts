import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { stripe } from '@/lib/stripe/config';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

// Use service role key for webhook operations (bypasses RLS)
function getSupabaseAdmin() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Missing Supabase environment variables');
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature');

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing stripe-signature header' },
        { status: 400 }
      );
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err: any) {
      console.error('Webhook signature verification failed:', err.message);
      return NextResponse.json(
        { error: `Webhook Error: ${err.message}` },
        { status: 400 }
      );
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: error?.message || 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const { userId, workspaceId, plan } = session.metadata || {};

  if (!userId || !workspaceId || !plan) {
    console.error('Missing metadata in checkout session');
    return;
  }

  const supabaseAdmin = getSupabaseAdmin();

  // Retrieve subscription details
  const subscriptionId = session.subscription as string;
  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  // Create or update subscription record
  const { error: subError } = await supabaseAdmin.from('subscriptions').upsert(
    {
      user_id: userId,
      workspace_id: workspaceId,
      plan_name: plan,
      status: 'active',
      stripe_customer_id: session.customer as string,
      stripe_subscription_id: subscriptionId,
      stripe_price_id: subscription.items.data[0]?.price.id,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      started_at: new Date().toISOString(),
      expires_at: new Date(subscription.current_period_end * 1000).toISOString(),
    },
    { onConflict: 'stripe_subscription_id' }
  );

  if (subError) {
    console.error('Failed to create subscription:', subError);
    return;
  }

  // Update workspace plan
  const { error: workspaceError } = await supabaseAdmin
    .from('workspaces')
    .update({ plan: plan })
    .eq('id', workspaceId);

  if (workspaceError) {
    console.error('Failed to update workspace plan:', workspaceError);
  }

  console.log(`Checkout completed for workspace ${workspaceId}, plan: ${plan}`);
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const supabaseAdmin = getSupabaseAdmin();

  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status: subscription.status === 'active' ? 'active' : subscription.status === 'canceled' ? 'cancelled' : 'expired',
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      cancel_at_period_end: subscription.cancel_at_period_end,
      expires_at: new Date(subscription.current_period_end * 1000).toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);

  if (error) {
    console.error('Failed to update subscription:', error);
    return;
  }

  // If subscription is canceled, update workspace plan to FREE
  if (subscription.status === 'canceled') {
    const { data: subData } = await supabaseAdmin
      .from('subscriptions')
      .select('workspace_id')
      .eq('stripe_subscription_id', subscription.id)
      .single();

    if (subData?.workspace_id) {
      await supabaseAdmin
        .from('workspaces')
        .update({ plan: 'FREE' })
        .eq('id', subData.workspace_id);
    }
  }

  console.log(`Subscription updated: ${subscription.id}, status: ${subscription.status}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const supabaseAdmin = getSupabaseAdmin();

  const { error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      status: 'cancelled',
      expires_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);

  if (error) {
    console.error('Failed to delete subscription:', error);
    return;
  }

  // Update workspace plan to FREE
  const { data: subData } = await supabaseAdmin
    .from('subscriptions')
    .select('workspace_id')
    .eq('stripe_subscription_id', subscription.id)
    .single();

  if (subData?.workspace_id) {
    await supabaseAdmin
      .from('workspaces')
      .update({ plan: 'FREE' })
      .eq('id', subData.workspace_id);
  }

  console.log(`Subscription deleted: ${subscription.id}`);
}