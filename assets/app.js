(function(){
  const $ = (q)=>document.querySelector(q);
  const $$ = (q)=>Array.from(document.querySelectorAll(q));

  const path = (location.pathname.split('/').pop() || 'index.html');
  $$('.links a').forEach(a=>{
    if(a.getAttribute('href')===path) a.classList.add('active');
  });

  const toast = $('#toast');
  function showToast(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(()=>toast.classList.remove('show'), 2600);
  }
  window.SDGDPToast = showToast;

  const form = $('#sdgdpForm');
  if(form){
    const fields = [
      'project','month','domain','responsible','question','scope','criteria',
      'out_chatgpt','out_aistudio','out_notebooklm','decision','limitations'
    ];

    try{
      const saved = JSON.parse(localStorage.getItem('sdgdpDraft')||'{}');
      fields.forEach(id=>{
        const el = document.getElementById(id);
        if(el && saved[id]!=null) el.value = saved[id];
      });
    }catch(e){}

    fields.forEach(id=>{
      const el = document.getElementById(id);
      if(!el) return;
      el.addEventListener('input', ()=>{
        const draft = {};
        fields.forEach(fid=>{
          const fel = document.getElementById(fid);
          if(fel) draft[fid] = fel.value;
        });
        localStorage.setItem('sdgdpDraft', JSON.stringify(draft));
      });
    });

    const chk = $('#takeResponsibility');
    const finalizeBtn = $('#finalizeBtn');
    function syncBtn(){
      finalizeBtn.disabled = !chk.checked;
      finalizeBtn.style.opacity = chk.checked ? '1' : '.55';
      finalizeBtn.style.cursor = chk.checked ? 'pointer' : 'not-allowed';
    }
    chk.addEventListener('change', syncBtn);
    syncBtn();

    function buildDisclosure(){
      const now = new Date();
      const data = {};
      fields.forEach(fid=>{
        const el = document.getElementById(fid);
        data[fid] = el ? el.value.trim() : '';
      });
      data.generated_at = now.toISOString();
      data.version = "MVP-1.0";

      const summary =
`SDGDP DISCLOSURE (MVP)
======================
Project: ${data.project}
Month: ${data.month}
Domain: ${data.domain}
Responsible Human: ${data.responsible}

1) Question
${data.question}

2) Scope / Assumptions
${data.scope}

3) Parallel Generation (manual paste)
- ChatGPT output length: ${data.out_chatgpt.length} chars
- Google AI Studio output length: ${data.out_aistudio.length} chars
- NotebookLM notes length: ${data.out_notebooklm.length} chars

4) Human Decision Gate (accept/reject/defer + rationale)
${data.decision}

5) Selection Criteria
${data.criteria}

6) Limitations / Risks (mandatory)
${data.limitations}

Metadata
- Generated: ${now.toString()}
- Version: ${data.version}
`;
      return {data, summary};
    }

    $('#exportJson').addEventListener('click', ()=>{
      const {data} = buildDisclosure();
      const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `sdgdp_disclosure_${(data.month||'unknown').replace(/\s+/g,'_')}.json`;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast("Exported JSON disclosure.");
    });

    $('#exportTxt').addEventListener('click', ()=>{
      const {summary, data} = buildDisclosure();
      const blob = new Blob([summary], {type:'text/plain'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `sdgdp_disclosure_${(data.month||'unknown').replace(/\s+/g,'_')}.txt`;
      a.click();
      URL.revokeObjectURL(a.href);
      showToast("Exported TXT disclosure.");
    });

    $('#printBtn').addEventListener('click', ()=>{
      const {summary} = buildDisclosure();
      const w = window.open('', '_blank');
      w.document.write(`<pre style="white-space:pre-wrap;font:14px/1.55 ui-monospace,Menlo,Consolas,monospace;padding:18px;">${summary.replace(/</g,'&lt;')}</pre>`);
      w.document.close();
      w.focus();
      w.print();
      showToast("Opened printable disclosure.");
    });

    finalizeBtn.addEventListener('click', ()=>{
      const {data} = buildDisclosure();
      data.finalized = true;
      data.finalized_at = new Date().toISOString();
      localStorage.setItem('sdgdpFinal', JSON.stringify(data));
      showToast("Finalized. Saved to localStorage as sdgdpFinal.");
    });

    $('#clearBtn').addEventListener('click', ()=>{
      if(confirm("Clear local draft?")){
        localStorage.removeItem('sdgdpDraft');
        showToast("Draft cleared.");
        location.reload();
      }
    });
  }
})();