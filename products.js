/* =====================================================================
   PRODUCT CATALOGUE  –  add a new software by adding one entry below.
   Every software has 3 packages: Basic, Premium, Advanced.
   status: 'available' (shown with packages) | 'soon' (shown as Coming soon)
           | 'custom' (request card, no packages)
   ===================================================================== */
window.CATEGORIES = ['Education','Business & Retail','Hospitality','Healthcare','Services & Custom'];
window.TIERS = ['Basic','Premium','Advanced'];
window.PRODUCTS = [
  {
    id:'school', cat:'Education', name:'School Management System', status:'available', icon:'students',
    summary:'Manage students, teachers, attendance, fees, results and reports from one platform.',
    tiers:{
      Basic:['Student Management','Attendance','Fee Management','Basic Reports'],
      Premium:['All Basic features','Teacher Management','Examination & Results','Advanced Reports'],
      Advanced:['All Premium features','Complete management features','Installation & Setup','Training & Support']
    },
    spotlight:true   /* shows the demo, screenshots and video sections on this page */
  },
  {
    id:'custom', cat:'Services & Custom', name:'Custom Software', status:'custom', icon:'central',
    summary:'Have a different idea or business? Tell us what you need and we will plan it with you.'
  }
  /* Example of a future product (remove the comment marks to use):
  ,{ id:'pos', cat:'Business & Retail', name:'Shop POS & Inventory', status:'soon', icon:'fees',
     summary:'Sales, stock and daily reports for shops.',
     tiers:{ Basic:['...'], Premium:['...'], Advanced:['...'] } }
  */
];

/* Default profile (editable later from the Admin panel). Replace freely. */
window.PROFILE = {
  name:'AR Software Solutions',
  tag:'Software for schools and businesses',
  bio:'We build simple, reliable management software that helps schools and businesses organise their records, track payments and save time.\n\nEvery software comes in three packages (Basic, Premium and Advanced), and we can also plan custom software for your needs.',
  photo:'',
  whatsapp:'', email:'', social:''
};
