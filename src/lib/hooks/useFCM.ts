import { useEffect, useCallback, useRef } from 'react';
import { USE_FIREBASE, getFirebaseMessaging } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { getDb } from '../firebase';
import toast from 'react-hot-toast';

/**
 * useFCM — requests notification permission, gets FCM token,
 * saves it to /users/{uid}.fcmToken, and listens for foreground messages.
 */
export function useFCM(uid: string | null) {
  const tokenRef = useRef<string | null>(null);

  const requestPermission = useCallback(async () => {
    if (!USE_FIREBASE || !uid) return null;

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('[FCM] Notification permission denied');
        return null;
      }

      const { messaging, getToken } = await getFirebaseMessaging();
      const token = await getToken(messaging, {
        vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY || '',
      });

      if (token) {
        tokenRef.current = token;
        // Save token to user profile
        const userRef = doc(getDb(), 'users', uid);
        await updateDoc(userRef, { fcmToken: token });
        console.log('[FCM] Token saved');
      }

      return token;
    } catch (err) {
      console.error('[FCM] Error getting token:', err);
      return null;
    }
  }, [uid]);

  // Set up foreground message handler
  useEffect(() => {
    if (!USE_FIREBASE || !uid) return;

    let unsub: (() => void) | undefined;

    (async () => {
      try {
        const { messaging, onMessage } = await getFirebaseMessaging();
        unsub = onMessage(messaging, (payload) => {
          const title = payload.notification?.title || 'NeedGraph Alert';
          const body = payload.notification?.body || '';
          toast(
            `${title}: ${body}`,
            {
              icon: '🔔',
              style: {
                background: '#111118',
                color: '#F0F0F5',
                border: '1px solid #1E1E2E',
              },
              duration: 6000,
            },
          );
        });
      } catch (err) {
        // Messaging not supported (e.g., no service worker)
        console.warn('[FCM] Foreground listener not set up:', err);
      }
    })();

    return () => {
      if (unsub) unsub();
    };
  }, [uid]);

  return { requestPermission, token: tokenRef.current };
}
