// Send team invitation emails
// Called by the invite_member RPC function after creating an invitation
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.119.0';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) => 
  new Response(JSON.stringify(body), { 
    status, 
    headers: { ...CORS, 'Content-Type': 'application/json' } 
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);

  try {
    const { email, name, property_name, invite_token, invited_by_name } = await req.json();

    if (!email || !invite_token || !property_name) {
      return json({ error: 'Missing required fields' }, 400);
    }

    // Build the invitation link
    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:4173';
    const inviteLink = `${appUrl}/signup.html?invite=${invite_token}`;

    // Get Resend API key from secrets
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    
    if (!resendApiKey) {
      // Fall back to console logging if Resend is not configured
      console.log(`📧 Invitation Email (not sent - Resend not configured):`);
      console.log(`To: ${email}`);
      console.log(`Invitation Link: ${inviteLink}`);
      return json({ 
        success: true, 
        message: 'Invitation created (email logging enabled - configure Resend for production)',
        invite_link: inviteLink 
      });
    }

    // Send email via Resend
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${resendApiKey}`,
      },
      body: JSON.stringify({
        from: 'noreply@nammastay.app',
        to: email,
        subject: `You're invited to join ${property_name} on NammaStay`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>You're invited to NammaStay!</h2>
            <p>Hi ${name ? name.split(' ')[0] : 'there'},</p>
            <p>${invited_by_name || 'An owner'} has invited you to manage <strong>${property_name}</strong> on NammaStay.</p>
            <p style="margin: 30px 0;">
              <a href="${inviteLink}" style="background-color: #007AFF; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                Accept Invitation & Sign Up
              </a>
            </p>
            <p style="color: #666; font-size: 12px;">
              This invitation expires in 7 days. 
              If you didn't expect this invitation, you can safely ignore this email.
            </p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="color: #999; font-size: 11px;">NammaStay • Property Management Made Easy</p>
          </div>
        `,
      }),
    });

    if (!emailResponse.ok) {
      const error = await emailResponse.text();
      console.error('Resend API error:', error);
      return json({ error: `Failed to send email: ${error}` }, emailResponse.status);
    }

    const result = await emailResponse.json();
    console.log('Email sent successfully:', result);

    return json({ 
      success: true, 
      message: 'Invitation email sent',
      email_id: result.id 
    });

  } catch (error) {
    console.error('Error:', error);
    return json({ error: error.message }, 500);
  }
});
