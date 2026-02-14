import { NextRequest, NextResponse } from 'next/server';
import genAI from '@/lib/gemini/client';

interface TreatmentRecord {
  customer_name: string;
  site_address: string;
  technician_name: string;
  date_time: string;
  gps_lat: number | null;
  gps_lng: number | null;
  gps_accuracy_m: number | null;
  pest_species: string[];
  treatment_chemical: string;
  chemical_concentration: string;
  batch_number: string;
  application_method: string;
  ppe_used: string;
  risk_assessment_notes: string;
  follow_up_required: boolean;
}

interface TranscribeResponse {
  transcript: string;
  extracted_record_json: TreatmentRecord;
  compliance_ready: boolean;
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Convert audio file to base64
    const bytes = await audioFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const audioBase64 = buffer.toString('base64');

    // Determine MIME type
    const mimeType = audioFile.type || 'audio/webm';

    // Step 1: Transcribe audio
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const transcriptionResult = await model.generateContent([
      {
        inlineData: {
          mimeType: mimeType,
          data: audioBase64,
        },
      },
      { text: 'Transcribe this audio file accurately.' },
    ]);

    const transcript = transcriptionResult.response.text();

    // Step 2: Extract structured data from transcript
    const extractionModel = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            customer_name: { type: 'string' },
            site_address: { type: 'string' },
            technician_name: { type: 'string' },
            date_time: { type: 'string' },
            gps_lat: { type: ['number', 'null'] },
            gps_lng: { type: ['number', 'null'] },
            gps_accuracy_m: { type: ['number', 'null'] },
            pest_species: {
              type: 'array',
              items: { type: 'string' },
            },
            treatment_chemical: { type: 'string' },
            chemical_concentration: { type: 'string' },
            batch_number: { type: 'string' },
            application_method: { type: 'string' },
            ppe_used: { type: 'string' },
            risk_assessment_notes: { type: 'string' },
            follow_up_required: { type: 'boolean' },
          },
          required: [
            'customer_name',
            'site_address',
            'technician_name',
            'date_time',
            'gps_lat',
            'gps_lng',
            'gps_accuracy_m',
            'pest_species',
            'treatment_chemical',
            'chemical_concentration',
            'batch_number',
            'application_method',
            'ppe_used',
            'risk_assessment_notes',
            'follow_up_required',
          ],
        },
      },
    });

    const extractionPrompt = `
Extract the following treatment record information from this transcript. If a field is not mentioned, use appropriate default values:
- customer_name: Customer or client name
- site_address: Full address of treatment site
- technician_name: Name of the technician performing treatment
- date_time: Date and time of treatment (ISO 8601 format)
- gps_lat: GPS latitude (null if not mentioned)
- gps_lng: GPS longitude (null if not mentioned)
- gps_accuracy_m: GPS accuracy in meters (null if not mentioned)
- pest_species: Array of pest species treated (e.g., ["termites", "ants"])
- treatment_chemical: Name of chemical used
- chemical_concentration: Concentration of chemical (e.g., "2.5%")
- batch_number: Batch number of chemical
- application_method: Method of application (e.g., "spray", "bait")
- ppe_used: Personal protective equipment used
- risk_assessment_notes: Any risk assessment notes
- follow_up_required: Boolean indicating if follow-up is needed

Transcript:
${transcript}
`;

    const extractionResult = await extractionModel.generateContent(
      extractionPrompt
    );
    const extractedData: TreatmentRecord = JSON.parse(
      extractionResult.response.text()
    );

    // Step 3: Check compliance readiness
    const requiredFields: (keyof TreatmentRecord)[] = [
      'customer_name',
      'site_address',
      'technician_name',
      'date_time',
      'pest_species',
      'treatment_chemical',
      'chemical_concentration',
      'batch_number',
      'application_method',
      'ppe_used',
    ];

    const compliance_ready = requiredFields.every((field) => {
      const value = extractedData[field];
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return value !== null && value !== undefined && value !== '';
    });

    const response: TranscribeResponse = {
      transcript,
      extracted_record_json: extractedData,
      compliance_ready,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: any) {
    console.error('Error in transcribe API:', error);
    return NextResponse.json(
      { error: 'Failed to process audio', details: error.message },
      { status: 500 }
    );
  }
}