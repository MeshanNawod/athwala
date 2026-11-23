/* Athwala – settings
   1. Firebase: paste your web app config from Firebase console → Project settings → Your apps.
      Leave apiKey empty to run in DEMO mode (data is kept in this browser only).
   2. Google Maps: paste a Maps JavaScript API key. Leave empty to use free OpenStreetMap maps.
   3. Admins: emails listed here get the admin panel. Put the same emails in firestore.rules. */

export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

export const googleMapsKey = "";

export const adminEmails = [
  "admin@athwala.lk"
];

/* Where the map starts before GPS answers (Colombo) */
export const defaultCenter = { lat: 6.9271, lng: 79.8612 };

/* How far to look for workers, in km */
export const searchRadiusKm = 30;
