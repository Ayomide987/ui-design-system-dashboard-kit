"use strict";
document.addEventListener("DOMContentLoaded",function(){
  var rows=[
    ["Apollo Website","Adaeze","42","Active"],["Billing API","Tunde","18","Active"],
    ["Chat Widget","Funmi","27","Pending"],["Data Pipeline","Chidi","35","Active"],
    ["Email Templates","Adaeze","9","Done"],["Field App","Tunde","51","Active"],
    ["Growth Audit","Funmi","14","Pending"],["Help Centre","Chidi","22","Done"],
    ["Identity Refresh","Adaeze","31","Active"],["Jobs Board","Tunde","16","Pending"],
    ["KYC Flow","Funmi","44","Active"],["Landing Pages","Chidi","12","Done"]
  ];
  var badge={"Active":"badge--success","Pending":"badge--warning","Done":"badge--info"};
  var table=window.UiKitTable({
    rows:rows,pageSize:5,
    tbody:document.getElementById("demo-table-body"),
    pager:document.getElementById("demo-table-pager"),
    emptyEl:document.getElementById("demo-table-empty"),
    renderRow:function(r){return "<tr><td>"+escapeHtml(r[0])+"</td><td>"+escapeHtml(r[1])+
      "</td><td>"+escapeHtml(r[2])+'</td><td><span class="badge '+badge[r[3]]+'">'+escapeHtml(r[3])+"</span></td></tr>"},
    onRender:function(n,page,pages){
      document.getElementById("demo-table-status").textContent=
        n+" demo project(s) · page "+page+" of "+pages;}
  });
  table.render();
  document.querySelectorAll("#demo-table [data-sort]").forEach(function(btn){
    btn.addEventListener("click",function(){
      var dir=table.sortBy(Number(btn.dataset.sort));
      document.querySelectorAll("#demo-table th[aria-sort]").forEach(function(th){
        th.setAttribute("aria-sort","none")});
      btn.closest("th").setAttribute("aria-sort",dir===1?"ascending":"descending");
    });
  });
  document.getElementById("table-filter").addEventListener("input",function(e){
    var q=e.target.value.trim().toLowerCase();
    table.setRows(rows.filter(function(r){
      return r.join(" ").toLowerCase().includes(q)}));
  });
});
