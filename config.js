/* =====================================================================
   SITE SETTINGS  –  the only file you need to edit.
   Leave a value empty ('') until you have it. Every button keeps working:
   empty values fall back to the contact form.
   ===================================================================== */
window.SITE_CONFIG = {
  company: 'AR Software Solutions',

  /* Your real software URL, for example 'https://your-demo-site.netlify.app'.
     Best practice: use a separate demo copy with sample data only. */
  demoUrl: '',

  /* Optional demo login shown in "How to try the demo". Use a demo account only. */
  demoLogin: { email: '', password: '' },

  /* Video: YouTube / Vimeo link (e.g. https://www.youtube.com/watch?v=XXXX)
     or a direct video file (.mp4 / .webm) uploaded to assets/. */
  videoUrl: '',

  /* WhatsApp number with country code, digits only. Example: '923001234567' */
  whatsapp: '923052457570',

  /* Public email shown in the contact section (optional). */
  email: 'muhammadanus1598@gmail.com',

  /* Contact form delivery:
     'firebase' -> saved in your own Firebase and shown in Admin > Inquiries
                   (works on any host: GitHub, Vercel, Netlify...)
     'netlify'  -> Netlify Forms (works automatically after deploy on Netlify,
                   submissions appear in Netlify dashboard > Forms)
     'endpoint' -> any form service that accepts a POST, e.g. Formspree:
                   set formEndpoint: 'https://formspree.io/f/xxxxxxx' */
  formMode: 'firebase',
  formEndpoint: '',

  /* Admin panel (add categories, software and your profile from the website).
     Leave empty to try it in DEMO MODE (changes stay only in your browser).
     To make it real, paste your Firebase web config here (see README). */
  firebase: {
    apiKey: 'AIzaSyCxaiWkYKrCJaYkkUqbsgxbM25iLkzJXDY',
    authDomain: 'ar-software-site.firebaseapp.com',
    databaseURL: 'https://ar-software-site-default-rtdb.asia-southeast1.firebasedatabase.app',
    projectId: 'ar-software-site',
    appId: '1:265490558052:web:b1028fdf8a586b6bfc0371'
  }
};
