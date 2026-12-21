import fs from 'node:fs'
let html=fs.readFileSync('dist/index.html','utf8')
for(const file of fs.readdirSync('dist/assets')){
 const body=fs.readFileSync('dist/assets/'+file,'utf8')
 html=file.endsWith('.js')?html.replace(/<script .*?<\/script>/,()=>'<script type="module">'+body+'</script>'):html.replace(/<link rel="stylesheet".*?>/,()=>'<style>'+body+'</style>')
}
fs.writeFileSync('dist/index.html',html)
fs.writeFileSync('dist/index.html.d.ts','declare const html:string; export default html')
