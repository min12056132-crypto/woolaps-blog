function woolapsCard(btn){
  var d=btn.dataset, W=1080, H=1080;
  var c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d');
  var F='"Noto Sans KR","Noto Sans CJK KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
  function rr(a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();x.fill();}
  var seed=(parseInt(d.seed||'7',10)||7)>>>0; function rnd(){seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;}
  x.fillStyle='#f7f9fc'; x.fillRect(0,0,W,H);
  var pal=['#ffd2ad','#ffb27a','#bcd4fb','#8fb6f4','#c4ebd5','#e4e9f0','#e4e9f0'];
  for(var i=0;i<11;i++){for(var j=0;j<5;j++){x.fillStyle=pal[Math.floor(rnd()*pal.length)]; rr(i*100-30,j*100-30,80,80,12);}}
  x.strokeStyle='#ffffff'; x.lineWidth=26; x.beginPath(); x.moveTo(0,330); x.lineTo(W,250); x.stroke();
  x.strokeStyle='#a8c8f5'; x.lineWidth=54; x.lineCap='round'; x.beginPath(); x.moveTo(-20,380); x.bezierCurveTo(300,250,700,440,W+20,310); x.stroke();
  // pin
  var px=W/2, py=205, s=120;
  x.fillStyle='rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(px,py+s*0.62,s*0.30,s*0.08,0,0,Math.PI*2); x.fill();
  x.beginPath(); x.moveTo(px,py+s*0.6); x.bezierCurveTo(px-s*0.78,py-s*0.05,px-s*0.56,py-s*0.68,px,py-s*0.68); x.bezierCurveTo(px+s*0.56,py-s*0.68,px+s*0.78,py-s*0.05,px,py+s*0.6); x.closePath();
  x.fillStyle='#ff8a3d'; x.fill(); x.lineWidth=s*0.07; x.strokeStyle='#fff'; x.lineJoin='round'; x.stroke();
  x.fillStyle='#fff'; x.beginPath(); x.arc(px,py-s*0.2,s*0.33,0,Math.PI*2); x.fill();
  x.fillStyle='#2a6fdb'; x.beginPath(); x.moveTo(px-s*0.22,py-s*0.22); x.lineTo(px-s*0.15,py-s*0.38); x.lineTo(px+s*0.15,py-s*0.38); x.lineTo(px+s*0.22,py-s*0.22); x.closePath(); x.fill();
  x.fillStyle='#12306b'; x.fillRect(px-s*0.19,py-s*0.22,s*0.38,s*0.19); x.fillStyle='#fff'; x.fillRect(px-s*0.055,py-s*0.13,s*0.11,s*0.10);
  // panel
  x.fillStyle='#12306b'; x.fillRect(0,420,W,H-420);
  x.fillStyle='#8fb6f4'; x.fillRect(0,420,W,8);
  x.textBaseline='alphabetic'; x.textAlign='left';
  x.fillStyle='#cfe0ff'; x.font='500 40px '+F; x.fillText(d.loc||'',70,500);
  x.fillStyle='#ffffff'; var fs=140; x.font='900 '+fs+'px '+F; while(x.measureText(d.dong||'').width>W-140&&fs>60){fs-=6;x.font='900 '+fs+'px '+F;}
  x.fillText(d.dong||'',70,650);
  x.fillStyle='#ffb27a'; x.font='800 66px '+F; x.fillText('음식점 '+(d.n||'')+'개',70,745);
  x.fillStyle='#ffffff'; x.font='600 44px '+F; x.fillText('1위 '+(d.top||'')+' '+(d.toppct||'')+'%',70,825);
  if(d.over){x.fillStyle='#cfe0ff'; x.font='500 38px '+F; x.fillText('전국 평균보다 많은 업종: '+d.over,70,895);}
  x.fillStyle='#8fb6f4'; x.fillRect(70,950,W-140,3);
  x.fillStyle='#ffffff'; x.font='800 44px '+F; x.fillText('동네맵',70,1020);
  x.fillStyle='#cfe0ff'; x.font='500 34px '+F; x.textAlign='right'; x.fillText('woolaps.uk · 공개 데이터 기준',W-70,1020);
  c.toBlob(function(b){
    if(!b)return;
    var file=new File([b],'dongnemap-'+(d.dong||'card')+'.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:(d.dong||'')+' 상권 | 동네맵',text:(d.dong||'')+' 음식점 '+(d.n||'')+'개',url:location.href}).catch(function(){});
    }else{
      var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=file.name; document.body.appendChild(a); a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
    }
  },'image/png');
}
