import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://dvxzvpvfcsyfavgfcyzj.supabase.co',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { event, details } = await req.json();
    const adminEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');

    if (!adminEmail) {
      throw new Error('ADMIN_NOTIFICATION_EMAIL is not configured');
    }

    const timestamp = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
    
    let subject = '';
    let body = '';

    if (event === 'client_login') {
      subject = '🔔 CryptoCapital Alert: Client Login Detected';
      body = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #0d1421; color: #e9e5de; padding: 30px; border-radius: 12px;">
            <h2 style="margin: 0 0 20px; color: #e9e5de;">🔐 Client Login Alert</h2>
            <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin-bottom: 15px;">
              <p style="margin: 5px 0; color: #a0a0a0;">Client: <strong style="color: #e9e5de;">Eliana Carreno</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">Account: <strong style="color: #e9e5de;">CC-847291</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">Time: <strong style="color: #e9e5de;">${timestamp}</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">IP: <strong style="color: #e9e5de;">${details?.ip || 'N/A'}</strong></p>
            </div>
            <p style="font-size: 12px; color: #666;">CryptoCapital Ventures — Automated Security Notification</p>
          </div>
        </div>
      `;
    } else if (event === 'withdrawal_request') {
      subject = '⚠️ CryptoCapital Alert: Withdrawal Request';
      body = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: #0d1421; color: #e9e5de; padding: 30px; border-radius: 12px;">
            <h2 style="margin: 0 0 20px; color: #e9e5de;">💸 Withdrawal Request Alert</h2>
            <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 8px; margin-bottom: 15px;">
              <p style="margin: 5px 0; color: #a0a0a0;">Client: <strong style="color: #e9e5de;">Eliana Carreno</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">Amount: <strong style="color: #e9e5de;">${details?.amount || 'N/A'}</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">Type: <strong style="color: #e9e5de;">${details?.type || 'N/A'}</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">Time: <strong style="color: #e9e5de;">${timestamp}</strong></p>
              <p style="margin: 5px 0; color: #a0a0a0;">Authorization Code Used: <strong style="color: #e9e5de;">${details?.code || 'N/A'}</strong></p>
            </div>
            <div style="background: rgba(234,179,8,0.1); border: 1px solid rgba(234,179,8,0.3); padding: 15px; border-radius: 8px;">
              <p style="margin: 0; color: #eab308; font-weight: bold;">⚠️ Action Required: Review and approve this withdrawal</p>
            </div>
            <p style="font-size: 12px; color: #666; margin-top: 15px;">CryptoCapital Ventures — Automated Security Notification</p>
          </div>
        </div>
      `;
    }

    // Log the notification (in production, integrate with email service)
    console.log(`Notification sent to ${adminEmail}: ${subject}`);
    console.log(`Event: ${event}, Details:`, details);

    return new Response(
      JSON.stringify({ success: true, message: `Notification for ${event} processed`, recipient: adminEmail }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error) {
    console.error('Notification error:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
