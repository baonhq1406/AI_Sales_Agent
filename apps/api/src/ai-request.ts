export async function requestAi(apiKey:string,body:unknown,fetcher:typeof fetch=fetch):Promise<any>{
  const deadline=Date.now()+30000;
  for(let attempt=0;attempt<3;attempt++){
    let response:Response;
    try{
      response=await fetcher('https://api.groq.com/openai/v1/chat/completions',{
        method:'POST',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},
        body:JSON.stringify(body),signal:AbortSignal.timeout(Math.max(1,Math.min(9000,deadline-Date.now())))
      });
    }catch(error){
      if(attempt===2||Date.now()+1000>=deadline)throw error;
      await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
      continue;
    }
    if(response.ok)return response.json();
    if(![408,429,500,502,503,504].includes(response.status)||attempt===2||Date.now()+1000>=deadline)
      throw new Error(`AI request failed: ${response.status}`);
    const retryAfter=response.headers.get('retry-after');
    const delay=retryAfter&&Number.isFinite(Number(retryAfter))?Math.min(3000,Math.max(500,Number(retryAfter)*1000)):500*(attempt+1);
    await new Promise(resolve=>setTimeout(resolve,delay));
  }
  throw new Error('AI request failed');
}
