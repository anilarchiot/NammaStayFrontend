/**
 * Notification Service with Audio Alerts
 * Manages check-in and checkout notifications with distinct, loud audio alerts
 */

export class NotificationService {
  constructor() {
    this.audioContext = null;
    this.timers = new Map(); // booking_id -> { checkInTimer, checkOutTimer }
    this.activeNotifications = new Map(); // booking_id -> { checkInNotified, checkOutNotified }
  }

  /**
   * Initialize the audio context for generating notification sounds
   */
  async initAudioContext() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Resume audio context if it's suspended (required by modern browsers)
    if (this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        console.log('Audio context resumed');
      } catch (e) {
        console.error('Failed to resume audio context:', e);
      }
    }
  }

  /**
   * Generate and play check-in notification sound (gentle bell-like chime)
   * Frequency: 523Hz (C5 note), Duration: 1.5 seconds, Pattern: 2 gentle ascending chimes
   */
  async playCheckInSound() {
    try {
      await this.initAudioContext();
      const ctx = this.audioContext;
      const now = ctx.currentTime;

      // First chime - lower note
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.frequency.value = 523; // C5 note
      osc1.type = 'sine';
      
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
      
      osc1.start(now);
      osc1.stop(now + 0.6);

      // Second chime - higher note (ascending pattern)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.frequency.value = 659; // E5 note
      osc2.type = 'sine';
      
      gain2.gain.setValueAtTime(0, now + 0.7);
      gain2.gain.linearRampToValueAtTime(0.3, now + 0.75);
      gain2.gain.exponentialRampToValueAtTime(0.01, now + 1.35);
      
      osc2.start(now + 0.7);
      osc2.stop(now + 1.35);
      
      console.log('Check-in sound (ascending chimes) played successfully');
    } catch (e) {
      console.error('Check-in sound playback error:', e);
      throw e;
    }
  }

  /**
   * Generate and play checkout notification sound (subtle descending tone)
   * Frequency: 587Hz down to 440Hz, Duration: 1.5 seconds, Pattern: single descending slide
   */
  async playCheckOutSound() {
    try {
      await this.initAudioContext();
      const ctx = this.audioContext;
      const now = ctx.currentTime;

      // Create oscillator for descending tone
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sine';

      // Descending frequency sweep (D5 down to A4)
      oscillator.frequency.setValueAtTime(587, now);
      oscillator.frequency.exponentialRampToValueAtTime(440, now + 1.2);

      // Volume envelope - subtle attack and release
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.25, now + 0.08);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

      oscillator.start(now);
      oscillator.stop(now + 1.2);
      
      console.log('Checkout sound (descending slide) played successfully');
    } catch (e) {
      console.error('Checkout sound playback error:', e);
      throw e;
    }
  }

  /**
   * Format time difference in human-readable format
   */
  formatTimeDiff(ms) {
    const mins = Math.floor(ms / 60000);
    if (mins < 60) return `${mins} minute${mins !== 1 ? 's' : ''}`;
    const hours = Math.floor(mins / 60);
    return `${hours} hour${hours !== 1 ? 's' : ''} ${mins % 60} minute${(mins % 60) !== 1 ? 's' : ''}`;
  }

  /**
   * Schedule notifications for a booking
   * @param {Object} booking - Booking object with id, code, check_in_at, check_out_at
   * @param {Function} onNotification - Callback when notification is triggered
   */
  scheduleNotifications(booking, onNotification = null) {
    if (!booking.id || !booking.check_in_at || !booking.check_out_at) {
      return;
    }

    // Clear existing timers for this booking
    if (this.timers.has(booking.id)) {
      const existing = this.timers.get(booking.id);
      if (existing.checkInTimer) clearTimeout(existing.checkInTimer);
      if (existing.checkOutTimer) clearTimeout(existing.checkOutTimer);
    }

    const now = new Date().getTime();
    const checkInTime = new Date(booking.check_in_at).getTime();
    const checkOutTime = new Date(booking.check_out_at).getTime();
    const oneHourMs = 60 * 60 * 1000;

    // Calculate time until notifications
    const checkInNotificationTime = checkInTime - oneHourMs;
    const checkOutNotificationTime = checkOutTime - oneHourMs;

    const timers = {};

    // Schedule check-in notification (1 hour before)
    if (checkInNotificationTime > now) {
      const delayMs = checkInNotificationTime - now;
      timers.checkInTimer = setTimeout(() => {
        this.triggerCheckInNotification(booking, onNotification);
      }, delayMs);
    }

    // Schedule checkout notification (1 hour before)
    if (checkOutNotificationTime > now) {
      const delayMs = checkOutNotificationTime - now;
      timers.checkOutTimer = setTimeout(() => {
        this.triggerCheckOutNotification(booking, onNotification);
      }, delayMs);
    }

    this.timers.set(booking.id, timers);
  }

  /**
   * Trigger check-in notification
   */
  async triggerCheckInNotification(booking, onNotification) {
    if (!this.activeNotifications.has(booking.id)) {
      this.activeNotifications.set(booking.id, {});
    }
    const status = this.activeNotifications.get(booking.id);

    if (!status.checkInNotified) {
      status.checkInNotified = true;
      
      try {
        await this.playCheckInSound();
      } catch (e) {
        console.warn('Check-in sound playback failed:', e);
      }

      const message = `CHECK-IN REMINDER: Booking ${booking.code} - Guest arrives in 1 hour`;
      this.showBrowserNotification(message, {
        tag: `checkin-${booking.id}`,
        icon: '/assets/img/favicon.png',
        badge: '/assets/img/favicon.png',
      });

      if (onNotification) {
        onNotification({
          type: 'check-in',
          booking,
          message,
        });
      }
    }
  }

  /**
   * Trigger checkout notification
   */
  async triggerCheckOutNotification(booking, onNotification) {
    if (!this.activeNotifications.has(booking.id)) {
      this.activeNotifications.set(booking.id, {});
    }
    const status = this.activeNotifications.get(booking.id);

    if (!status.checkOutNotified) {
      status.checkOutNotified = true;

      try {
        await this.playCheckOutSound();
      } catch (e) {
        console.warn('Check-out sound playback failed:', e);
      }

      const message = `CHECKOUT REMINDER: Booking ${booking.code} - Guest checks out in 1 hour`;
      this.showBrowserNotification(message, {
        tag: `checkout-${booking.id}`,
        icon: '/assets/img/favicon.png',
        badge: '/assets/img/favicon.png',
      });

      if (onNotification) {
        onNotification({
          type: 'check-out',
          booking,
          message,
        });
      }
    }
  }

  /**
   * Show browser push notification
   */
  showBrowserNotification(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          requireInteraction: true, // Require user interaction to dismiss
          ...options,
        });
      } catch (e) {
        console.warn('Browser notification failed:', e);
      }
    }
  }

  /**
   * Request notification permission
   */
  static async requestPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return Notification.permission === 'granted';
  }

  /**
   * Clear notifications for a booking (e.g., after checkout)
   */
  clearNotifications(bookingId) {
    if (this.timers.has(bookingId)) {
      const existing = this.timers.get(bookingId);
      if (existing.checkInTimer) clearTimeout(existing.checkInTimer);
      if (existing.checkOutTimer) clearTimeout(existing.checkOutTimer);
      this.timers.delete(bookingId);
    }
    if (this.activeNotifications.has(bookingId)) {
      this.activeNotifications.delete(bookingId);
    }
  }

  /**
   * Test the notification sounds
   */
  async testSounds() {
    console.log('Testing check-in sound...');
    await this.playCheckInSound();
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    console.log('Testing check-out sound...');
    await this.playCheckOutSound();
  }
}

// Create singleton instance
export const notificationService = new NotificationService();
