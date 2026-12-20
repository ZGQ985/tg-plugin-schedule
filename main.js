/* 天冠学习 · 我的课程表插件 v1.0 */
(function(){
  'use strict';
  var KEY='schedule_v1', list=[], DAYS=['周一','周二','周三','周四','周五','周六','周日'];
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function $(id){return document.getElementById(id);}
  function $$(s){return Array.prototype.slice.call(document.querySelectorAll(s));}
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
  function todayIdx(){var d=new Date().getDay();return d===0?6:d-1;} // 0=周一
  function save(){TG.storage.set(KEY,list);}
  function load(cb){TG.storage.get(KEY,function(v){list=Array.isArray(v)?v:[];cb();});}
  function byDay(di){return list.filter(function(x){return x.day===di;}).sort(function(a,b){return (a.period||0)-(b.period||0);});}

  /* ---------- 首页挂件：今日课程 ---------- */
  function renderHome(){
    var di=todayIdx(), today=byDay(di);
    var rows=today.length?today.slice(0,4).map(function(x){
      return '<div class="row"><span class="p">第'+(x.period||'—')+'节</span><span class="cn">'+esc(x.name)+'</span><span class="rm">'+esc(x.room||'')+'</span></div>';
    }).join(''):'<div class="sub" style="padding:8px 0">今天没有课，享受自由时光 🌿</div>';
    document.body.innerHTML=
      '<div class="mini-top"><span>📅 我的课程表</span><span class="sub">'+DAYS[di]+' · '+today.length+' 节课</span></div>'+
      '<div class="mini-list">'+rows+'</div>'+
      '<button class="btn mini" id="open" style="margin-top:8px">查看整周课表 ›</button>';
    $('open').onclick=function(){TG.toast('点右上角 ⤢ 打开完整课程表');};
    TG.ready(Math.max(160,120+today.length*30));
  }

  /* ---------- 独立页：整周课表 ---------- */
  function renderFull(){
    var di=todayIdx();
    var cols=DAYS.map(function(d,i){
      var items=byDay(i).map(function(x){
        return '<div class="cls'+(i===di?' today':'')+'"><b>第'+(x.period||'—')+'节</b> '+esc(x.name)+
          (x.room?'<div class="sub">📍'+esc(x.room)+'</div>':'')+
          '<div class="ced"><button data-e="'+x.id+'">编辑</button><button data-d="'+x.id+'">删</button></div></div>';
      }).join('')||'<div class="sub" style="font-size:11px;padding:8px 0">—</div>';
      return '<div class="day'+(i===di?' today':'')+'"><div class="dh">'+d+(i===di?' · 今天':'')+'</div>'+items+'</div>';
    }).join('');
    document.body.innerHTML=
      '<div class="h">📅 我的课程表 <span class="sub">共 '+list.length+' 节课</span></div>'+
      '<button class="btn" id="add" style="margin-bottom:12px">＋ 添加课程</button>'+
      '<div class="week">'+cols+'</div>';
    $('add').onclick=function(){editor(null);};
    $$('[data-e]').forEach(function(b){b.onclick=function(){editor(find(b.getAttribute('data-e')));};});
    $$('[data-d]').forEach(function(b){b.onclick=function(){var id=b.getAttribute('data-d');list=list.filter(function(x){return x.id!==id;});save();renderFull();TG.toast('已删除');};});
    TG.ready(Math.max(520, 320+Math.max.apply(null,DAYS.map(function(_,i){return byDay(i).length;}))*70));
  }
  function find(id){return list.filter(function(x){return x.id===id;})[0];}

  function editor(x){
    var wrap=document.createElement('div'); wrap.className='modal';
    var opts=DAYS.map(function(d,i){return '<option value="'+i+'"'+((x?x.day:todayIdx())===i?' selected':'')+'>'+d+'</option>';}).join('');
    wrap.innerHTML='<div class="mbox"><div class="mh">'+(x?'编辑课程':'添加课程')+' <button class="mx" id="mx">✕</button></div>'+
      '<label>课程名称</label><input id="cn" value="'+esc(x?x.name:'')+'" placeholder="如：高等数学">'+
      '<label>星期</label><select id="cd">'+opts+'</select>'+
      '<label>第几节</label><input id="cp" type="number" min="1" max="12" value="'+(x?x.period:1)+'">'+
      '<label>教室 / 地点（可选）</label><input id="cr" value="'+esc(x?x.room:'')+'" placeholder="如：教三 301">'+
      '<div class="mact"><button class="btn ghost" id="cancel">取消</button><button class="btn" id="ok">保存</button></div></div>';
    document.body.appendChild(wrap);
    $('mx').onclick=$('cancel').onclick=function(){wrap.remove();};
    $('ok').onclick=function(){
      var name=$('cn').value.trim(),day=parseInt($('cd').value,10),period=parseInt($('cp').value,10)||1,room=$('cr').value.trim();
      if(!name){TG.toast('请填课程名称');return;}
      if(x){x.name=name;x.day=day;x.period=period;x.room=room;}
      else{list.push({id:uid(),name:name,day:day,period:period,room:room});}
      save();wrap.remove();renderFull();TG.toast('已保存');
    };
  }

  load(function(){ if(TG.slot==='home') renderHome(); else renderFull(); });
})();
