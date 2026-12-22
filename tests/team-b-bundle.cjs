// Rebuild the portable local teaching page with the checked-out B subject sources.
// This leaves the A player, root index and repository dependency files untouched.
const fs=require('node:fs')
function bundle(){
  const page=require('../scripts/practice-page.mjs').practicePage()
  const file='docs/team-b-试讲-147.html',tmp='docs/team-b-试讲-147.test.html'
  fs.writeFileSync(tmp,page);require('./team-b-preview.cjs')(tmp)
  fs.renameSync(tmp,file);console.log('Verified',file,fs.statSync(file).size,'bytes')
}
if(!process.env.NODE_TEST_CONTEXT&&require.main===module)bundle()
