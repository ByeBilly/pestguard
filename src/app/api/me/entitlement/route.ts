import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase?.auth?.getUser();

    if (authError || !user) {
      return NextResponse?.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Fetch user profile with entitlement fields
    const { data: profile, error: profileError } = await supabase?.from('user_profiles')?.select('plan, subscription_status, current_period_end')?.eq('id', user?.id)?.single();

    if (profileError) {
      console.error('Error fetching profile:', profileError);
      return NextResponse?.json(
        { error: 'Failed to fetch entitlement data' },
        { status: 500 }
      );
    }

    // Log entitlement check
    await supabase?.from('audit_logs')?.insert({
      user_id: user?.id,
      event_type: 'entitlement_checked',
      event_data: {
        plan: profile?.plan,
        subscription_status: profile?.subscription_status,
      },
    });

    return NextResponse?.json({
      plan: profile?.plan || 'free',
      subscription_status: profile?.subscription_status,
      current_period_end: profile?.current_period_end,
    });
  } catch (error) {
    console.error('Entitlement check error:', error);
    return NextResponse?.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}