import client from "./client";

// Public endpoint, no auth — the VAPID public key is meant to be handed to
// pushManager.subscribe(), not a secret.
export async function getVapidPublicKey() {
  const { data } = await client.get("/push/vapid-public-key");
  return data.public_key;
}

// subscription is the browser's PushSubscription.toJSON() shape:
// { endpoint, keys: { p256dh, auth } }
export async function savePushSubscription(subscription) {
  const { data } = await client.post("/me/push-subscription", subscription);
  return data;
}
