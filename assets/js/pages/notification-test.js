import { page, $, toast, modal, field } from '../core.js';
import { notificationService } from '../notification-service.js';

page(null, async () => {
  const dlg = $('.ns-dialog');
  dlg.innerHTML = `
    <div style="padding:22px 26px;border-bottom:1px solid #F0EBDB">
      <div style="font-family:'Sora',sans-serif;font-size:18px;font-weight:700">Notification Sound Test</div>
      <div class="ns-muted" style="font-size:12.5px;margin-top:4px">Test the check-in and checkout notification sounds</div>
    </div>

    <div style="padding:22px 26px;display:flex;flex-direction:column;gap:20px">
      <div style="background:#FBF9F1;border:1px solid #F0EBDB;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div style="font-weight:700">✅ Check-in Notification (1 hour before)</div>
        <div class="ns-muted" style="font-size:13px">
          Sound: High-frequency beep pattern (800Hz, 3 beeps)<br>
          Duration: ~2 seconds<br>
          Purpose: Alert staff when guest is arriving soon<br>
          Example: Guest checks in at 6:30 PM → Alert at 5:30 PM
        </div>
        <button type="button" class="ns-btn" id="test-checkin" style="align-self:flex-start">Play check-in sound</button>
      </div>

      <div style="background:#FBF9F1;border:1px solid #F0EBDB;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div style="font-weight:700">🚪 Checkout Notification (1 hour before)</div>
        <div class="ns-muted" style="font-size:13px">
          Sound: Lower-frequency alarm pattern (400Hz, alternating double beeps)<br>
          Duration: ~2.5 seconds<br>
          Purpose: Alert staff when guest checkout time is approaching<br>
          Example: Guest checks out at 9:30 AM → Alert at 8:30 AM
        </div>
        <button type="button" class="ns-btn" id="test-checkout" style="align-self:flex-start">Play checkout sound</button>
      </div>

      <div style="background:#E8F5E9;border:1px solid #C8E6C9;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div style="font-weight:700">📋 How it works</div>
        <ul style="margin:0;padding-left:20px;font-size:13px;line-height:1.6">
          <li>When you open a booking page with an upcoming check-in or checkout, notifications are automatically scheduled</li>
          <li><strong>Check-in reminder:</strong> Triggers 1 hour before the scheduled check-in time</li>
          <li><strong>Checkout reminder:</strong> Triggers 1 hour before the scheduled checkout time</li>
          <li>Even if the stay has ended, you can still process checkout (no longer restricted to "checked_in" status only)</li>
          <li>Browser push notifications also appear (requires permission)</li>
          <li>Different sounds make it easy to tell them apart even without looking at the screen</li>
        </ul>
      </div>

      <div style="background:#FFF3E0;border:1px solid #FFE0B2;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div style="font-weight:700">🔔 Permission</div>
        <div class="ns-muted" style="font-size:13px">
          To see browser notifications, you need to grant permission. Click the button below to request.
        </div>
        <button type="button" class="ns-btn-ghost" id="request-perm" style="align-self:flex-start">Request notification permission</button>
      </div>

      <div style="background:#E3F2FD;border:1px solid #BBDEFB;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div style="font-weight:700">🧪 Simulate Notifications</div>
        <div class="ns-muted" style="font-size:13px">
          Schedule test notifications for a fictional booking that triggers in 5 seconds for check-in and 15 seconds for checkout
        </div>
        <button type="button" class="ns-btn-ghost" id="test-schedule" style="align-self:flex-start">Schedule test notification</button>
      </div>

      <div style="background:#FCE4EC;border:1px solid #F8BBD0;border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div style="font-weight:700">🐛 Debug Console</div>
        <div class="ns-muted" style="font-size:13px">
          Open your browser's Developer Tools (F12) to see detailed logs and debug any issues.
        </div>
        <div style="font-size:12px;background:#FFFFFF;border:1px solid #F8BBD0;border-radius:8px;padding:12px;max-height:150px;overflow-y:auto;font-family:monospace" id="debug-log"></div>
      </div>
    </div>

    <div class="ns-dialog-foot" style="padding:16px 26px;border-top:1px solid #F0EBDB">
      <a href="bookings.html" class="ns-btn-ghost">Back to bookings</a>
    </div>
  `;

  const debugLog = $('#debug-log');
  const logs = [];

  // Override console.log to show in page
  const originalLog = console.log;
  const originalError = console.error;
  const originalWarn = console.warn;

  const addLog = (level, message) => {
    const time = new Date().toLocaleTimeString();
    const text = `[${time}] ${level}: ${message}`;
    logs.push(text);
    debugLog.innerHTML = logs.slice(-10).join('<br>');
    debugLog.scrollTop = debugLog.scrollHeight;
  };

  console.log = (...args) => {
    originalLog(...args);
    addLog('LOG', args.join(' '));
  };

  console.error = (...args) => {
    originalError(...args);
    addLog('ERROR', args.join(' '));
  };

  console.warn = (...args) => {
    originalWarn(...args);
    addLog('WARN', args.join(' '));
  };

  addLog('INFO', 'Notification test page loaded');

  $('#test-checkin').addEventListener('click', async () => {
    try {
      console.log('Playing check-in sound...');
      await notificationService.playCheckInSound();
      toast('✅ Check-in sound played! 🔔');
    } catch (e) {
      console.error('Sound playback failed:', e);
      toast('❌ Sound playback failed: ' + e.message, { error: true });
    }
  });

  $('#test-checkout').addEventListener('click', async () => {
    try {
      console.log('Playing checkout sound...');
      await notificationService.playCheckOutSound();
      toast('✅ Checkout sound played! 🔔');
    } catch (e) {
      console.error('Sound playback failed:', e);
      toast('❌ Sound playback failed: ' + e.message, { error: true });
    }
  });

  $('#request-perm').addEventListener('click', async () => {
    try {
      console.log('Requesting notification permission...');
      const granted = await notificationService.constructor.requestPermission();
      console.log('Permission result:', granted ? 'GRANTED' : 'DENIED');
      toast(granted ? '✅ Notification permission granted!' : '❌ Notification permission denied', {
        error: !granted,
      });
    } catch (e) {
      console.error('Permission request failed:', e);
      toast('❌ Permission request failed: ' + e.message, { error: true });
    }
  });

  $('#test-schedule').addEventListener('click', async () => {
    try {
      console.log('Requesting permission for test...');
      await notificationService.constructor.requestPermission();
      
      const now = new Date();
      const checkIn = new Date(now.getTime() + 5000); // 5 seconds from now
      const checkOut = new Date(now.getTime() + 15000); // 15 seconds from now

      console.log('Scheduling test notifications...');
      console.log('Check-in will trigger at:', checkIn.toLocaleTimeString());
      console.log('Checkout will trigger at:', checkOut.toLocaleTimeString());

      notificationService.scheduleNotifications({
        id: 'test-' + Date.now(),
        code: 'TEST-' + String(Math.random()).slice(2, 6).toUpperCase(),
        check_in_at: checkIn.toISOString(),
        check_out_at: checkOut.toISOString(),
      }, (notification) => {
        console.log('Test notification triggered:', notification);
      });

      toast('⏰ Test notifications scheduled! Check-in alert in 5s, checkout in 15s. 📅');
    } catch (e) {
      console.error('Test schedule failed:', e);
      toast('❌ Test schedule failed: ' + e.message, { error: true });
    }
  });
});
