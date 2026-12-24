const result=document.querySelector("#demoResult");
document.querySelectorAll(".chip").forEach(button=>{
 button.addEventListener("click",()=>{
  document.querySelectorAll(".chip").forEach(item=>item.classList.remove("active"));
  button.classList.add("active");
  result.textContent=`${button.textContent} module selected. The Flask API is ready for this action.`;
 });
});
document.querySelector("#demoButton").addEventListener("click",async()=>{
 try{const response=await fetch("/api/demo");const data=await response.json();result.textContent=data.message}catch(error){result.textContent="Start the Flask server, then run the demo."}
});
