export default [
  {
    poster:'/posters/molevia.svg', preview:'/posters/molevia.webp',
    name:'Molevia AI', title:'Drug-Target Interaction Visualizer', type:'Research software', stack:'React · TypeScript · Flask · RDKit', status:'Research beta', year:'2026',
    repo:'https://github.com/safarhashim007/Drug-Target-Interaction-Visualizer-',
    demo:'https://drug-target-visualizer.onrender.com',
    problem:'A side-by-side comparison can make a calculated score look like a measurement. How can the interface show where each value comes from?',
    action:'I connected a React and TypeScript interface to a Flask API. RDKit analyzes SMILES and generates 3D conformers. The workspace brings PubChem and RCSB records into candidate comparisons and exportable reports.',
    lesson:'A blank cell is ambiguous. Marking a property “Not evaluated” makes it clear that a result is missing.',
    research:{
      title:'Molecular Solubility v1.0',
      summary:'A separate research companion predicts aqueous solubility from SMILES using the original ESOL-trained Random Forest, RDKit features and a React / FastAPI interface. The local Docker build was inference-tested; no public inference service is offered.',
      metrics:[['RMSE (logS)','0.8278 ± 0.0484'],['MAE (logS)','0.6301 ± 0.0486'],['R²','0.8058 ± 0.0536']],
      note:'Five reported cross-validation folds; unweighted means ± sample standard deviation, not an independent test or a confidence interval. ESOL: Delaney (2004). Non-commercial research and education only; not for clinical or formulation decisions.',
      model:'https://huggingface.co/ssaff666/molecular-solubility',
      evaluation:'https://github.com/safarhashim007/Drug-Target-Interaction-Visualizer-/tree/main/docs/solubility-v1'
    },
    featured:true
  },
  {
    poster:'/posters/ezpark.svg', preview:'/posters/ezpark.webp',
    name:'EZPark', title:'Parking System', type:'Desktop & console', stack:'Java · Swing · SQLite · JUnit', status:'Built', year:'2026',
    repo:'https://github.com/safarhashim007/Parking-System',
    problem:'A small lot has 10 two-wheeler slots and 5 car slots. Attendants need to see which spaces are free, even after the app restarts.',
    action:'I built a Java parking manager with Swing and console modes. It assigns slots, bills by parking time, checks monthly passes and reports revenue. On startup, it restores active tickets from SQLite to mark occupied slots.',
    lesson:'Sharing the parking rules between both interfaces let me test billing and slot allocation with JUnit independently of the desktop UI.',
    featured:true
  },
  {
    poster:'/posters/chandra.svg', preview:'/posters/chandra.webp',
    name:'CHANDRA', title:'Matching lunar images under changing light', type:'Computer vision', stack:'RoMa v2 · LRO NAC', status:'Research prototype', year:'2026',
    repo:'https://github.com/safarhashim007/Chandra'
  },
  {
    poster:'/posters/kitchenflow.svg', preview:'/posters/kitchenflow.webp',
    name:'KitchenFlow', title:'Kitchen tickets and station routing', type:'Restaurant operations', stack:'Node.js · JavaScript', status:'Portfolio release', year:'2026',
    repo:'https://github.com/safarhashim007/KitchenFlow'
  },
  {
    poster:'/posters/placement.svg', preview:'/posters/placement.webp',
    name:'Placement Eligibility Checker', title:'Screening by CGPA, arrears and skill score', type:'Console application', stack:'Java · File storage', status:'Built', year:'2026',
    repo:'https://github.com/safarhashim007/Placement-eligibility-checker-system'
  },
  {
    poster:'/posters/grades.svg', preview:'/posters/grades.webp',
    name:'Student Grade Manager', title:'Subject grades and per-student averages', type:'Command line', stack:'Python · File storage', status:'Built', year:'2026',
    repo:'https://github.com/safarhashim007/student-grade-manager'
  },
  {
    poster:'/posters/expenses.svg', preview:'/posters/expenses.webp',
    name:'Expense Tracker', title:'Daily expenses, categories and spending totals', type:'Command line', stack:'Python · File storage', status:'Built', year:'2026',
    repo:'https://github.com/safarhashim007/Expense-tracker'
  }
]
