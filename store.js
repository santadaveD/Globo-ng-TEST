(function(){
const cfg=window.FIREBASE_CONFIG,admins=window.ADMIN_EMAILS||[];
const S={enabled:false,user:null,cbs:[]};let db,auth;
const row=d=>Object.assign({id:d.id},d.data(),{createdAt:d.data().createdAt&&d.data().createdAt.toMillis?d.data().createdAt.toMillis():0});
const byNew=(a,b)=>a.createdAt-b.createdAt;
S.isAdmin=()=>!!(S.user&&S.user.email&&admins.includes(S.user.email));
S.onAuth=f=>S.cbs.push(f);
S.signIn=()=>auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).catch(e=>console.error(e));
S.signOut=()=>auth.signOut();
S.loadApproved=()=>db.collection('listings').where('status','==','approved').get().then(s=>s.docs.map(row).sort(byNew));
S.loadPending=()=>db.collection('listings').where('status','==','pending').get().then(s=>s.docs.map(row).sort(byNew));
S.submit=rec=>db.collection('listings').add(Object.assign({},rec,{status:'pending',ownerUid:S.user.uid,createdAt:firebase.firestore.FieldValue.serverTimestamp()}));
S.setStatus=(id,st)=>db.collection('listings').doc(id).update({status:st});
S.remove=id=>db.collection('listings').doc(id).delete();
try{
  if(!window.firebase)S.error='The Firebase library did not load. Check your internet or turn off ad blockers.';
  else if(!cfg||!cfg.projectId)S.error='firebase-config.js has a mistake. Check the quotes and commas.';
  else{firebase.initializeApp(cfg);auth=firebase.auth();db=firebase.firestore();S.enabled=true;
    auth.onAuthStateChanged(u=>{S.user=u;S.cbs.forEach(f=>f(u))});}
}catch(e){console.error(e);S.enabled=false;S.error='Firebase error: '+e.message}
window.Store=S;
})();
