async function testAdvisor() {
  console.log('Testing AI Hardware Advisor with Gemini 2.5...');
  const prompt = 'I have a budget of ₹70,000. I need a laptop for programming, ROS 2, machine learning, gaming and video editing. I prefer NVIDIA graphics and want at least 16GB RAM.';
  
  const startTime = Date.now();
  const res = await fetch('http://localhost:3000/api/advisor/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: prompt }]
    })
  });
  
  console.log('HTTP Status:', res.status, `(${Date.now() - startTime}ms)`);
  const data = await res.json();
  console.log('Tool Traces Count:', data.toolTraces ? data.toolTraces.length : 0);
  if (data.toolTraces) {
    data.toolTraces.forEach((t, i) => {
      console.log(`  Trace ${i + 1}: Tool = ${t.tool}, Args = ${JSON.stringify(t.args)}`);
    });
  }
  console.log('\n--- MODEL RESPONSE PREVIEW ---\n');
  console.log(data.content);
}

testAdvisor();

