"use strict";
document.addEventListener("DOMContentLoaded",function(){
  /* Fictional sample data — labelled as such everywhere it appears. */
  var week=[
    {day:"Mon",created:24,completed:19},{day:"Tue",created:32,completed:27},
    {day:"Wed",created:28,completed:31},{day:"Thu",created:42,completed:35},
    {day:"Fri",created:36,completed:39},{day:"Sat",created:18,completed:16},
    {day:"Sun",created:21,completed:14}
  ];
  drawChart(week);
  document.getElementById("chart-table-body").innerHTML=week.map(function(d){
    return "<tr><td>"+d.day+"</td><td>"+d.created+"</td><td>"+d.completed+"</td></tr>"}).join("");

  var rows=[
    ["Apollo Website","Homepage shipped","Adaeze","Done","6"],
    ["Billing API","Webhook retry added","Tunde","In progress","4"],
    ["Chat Widget","Awaiting design review","Funmi","Blocked","2"],
    ["Data Pipeline","Nightly job fixed","Chidi","Done","5"],
    ["Email Templates","Welcome series drafted","Adaeze","In progress","3"],
    ["Field App","Offline sync tested","Tunde","Done","8"],
    ["Growth Audit","Funnel analysis","Funmi","In progress","6"],
    ["Help Centre","12 articles published","Chidi","Done","7"],
    ["Identity Refresh","Logo options presented","Adaeze","In progress","5"],
    ["Jobs Board","Search filters added","Tunde","Done","4"],
    ["KYC Flow","Vendor blocked","Funmi","Blocked","1"],
    ["Landing Pages","A/B test launched","Chidi","In progress","3"]
  ];
  var badge={"Done":"badge--success","In progress":"badge--info","Blocked":"badge--danger"};
  var table=window.UiKitTable({
    rows:rows,pageSize:5,
    tbody:document.getElementById("activity-body"),
    pager:document.getElementById("activity-pager"),
    emptyEl:document.getElementById("activity-empty"),
    renderRow:function(r){return "<tr><td>"+escapeHtml(r[0])+"</td><td>"+escapeHtml(r[1])+
      "</td><td>"+escapeHtml(r[2])+'</td><td><span class="badge '+badge[r[3]]+'">'+escapeHtml(r[3])+
      "</span></td><td>"+escapeHtml(r[4])+"</td></tr>"},
    onRender:function(n,page,pages){
      document.getElementById("activity-status").textContent=
        n+" activity item(s) · page "+page+" of "+pages;}
  });
  table.render();
  document.querySelectorAll("#activity-table [data-sort]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var dir=table.sortBy(Number(btn.dataset.sort));
      document.querySelectorAll("#activity-table th[aria-sort]").forEach(function(th){
        th.setAttribute("aria-sort","none")});
      btn.closest("th").setAttribute("aria-sort",dir===1?"ascending":"descending");
    });
  });
  function applyFilters(){
    var q=document.getElementById("filter-search").value.trim().toLowerCase();
    var status=document.getElementById("filter-status").value;
    var owner=document.getElementById("filter-owner").value;
    table.setRows(rows.filter(function(r){
      return (!q||r.join(" ").toLowerCase().includes(q))&&
             (!status||r[3]===status)&&(!owner||r[2]===owner)}));
  }
  ["filter-search","filter-status","filter-owner"].forEach(function(id){
    var el=document.getElementById(id);
    el.addEventListener("input",applyFilters);
    el.addEventListener("change",applyFilters);
  });
});
/* Inline SVG bar + line chart with labelled axes. */
function drawChart(data){
  var W=720,H=320,padL=44,padR=16,padT=20,padB=40;
  var max=50,plotW=W-padL-padR,plotH=H-padT-padB,step=plotW/data.length,barW=step*0.46;
  function y(v){return padT+plotH-(v/max)*plotH}
  var svg='<svg class="chart" viewBox="0 0 '+W+" "+H+'" aria-hidden="true" focusable="false">';
  [0,10,20,30,40,50].forEach(function(v){
    svg+='<line class="chart-axis" x1="'+padL+'" y1="'+y(v)+'" x2="'+(W-padR)+'" y2="'+y(v)+'"/>';
    svg+='<text class="chart-label" x="'+(padL-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+v+"</text>";
  });
  data.forEach(function(d,i){
    var cx=padL+step*i+step/2;
    svg+='<rect class="chart-bar" x="'+(cx-barW/2)+'" y="'+y(d.created)+'" width="'+barW+
      '" height="'+(padT+plotH-y(d.created))+'" rx="4"><title>'+d.day+" created: "+d.created+"</title></rect>";
    svg+='<text class="chart-label" x="'+cx+'" y="'+(H-14)+'" text-anchor="middle">'+d.day+"</text>";
  });
  var points=data.map(function(d,i){
    return (padL+step*i+step/2)+","+y(d.completed)}).join(" ");
  svg+='<polyline class="chart-line" points="'+points+'"/>';
  data.forEach(function(d,i){
    var cx=padL+step*i+step/2;
    svg+='<circle class="chart-point" cx="'+cx+'" cy="'+y(d.completed)+'" r="5"><title>'+
      d.day+" completed: "+d.completed+"</title></circle>";
  });
  svg+='<text class="chart-label" x="'+padL+'" y="14">Tasks per day — bars: created · line: completed</text>';
  svg+="</svg>";
  document.getElementById("chart").innerHTML=svg;
}
