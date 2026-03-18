
var map=L.map('map',{maxBounds:[[ -30, 10],[ -16, 30 ]]}).setView([-22,17],6);

// basemaps
var osm=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png');
var esriSat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}');

osm.addTo(map);

L.control.layers({
    "OSM":osm,
    "Satellite (Esri)":esriSat
}).addTo(map);

var cluster=L.markerClusterGroup();

fetch('data/facilities.geojson')
.then(r=>r.json())
.then(data=>{

    var layer=L.geoJSON(data,{
        pointToLayer:function(f,latlng){
            return L.circleMarker(latlng,{
                radius:6,
                fillColor:"#38b6f5",
                color:"#fff",
                weight:1,
                fillOpacity:0.9
            });
        },
        onEachFeature:(f,l)=>l.bindPopup(f.properties.un_dashboard_popup_html)
    });

    cluster.addLayer(layer);
    map.addLayer(cluster);

    updateChart(data);
});

// styled legend + chart
function updateChart(data){
    let counts={};
    data.features.forEach(f=>{
        let c=f.properties.Condition||"Unknown";
        counts[c]=(counts[c]||0)+1;
    });

    let labels=Object.keys(counts);
    let values=Object.values(counts);

    new Chart(document.getElementById("chart"),{
        type:'bar',
        data:{labels:labels,datasets:[{data:values}]}
    });

    // color ramp
    let colors=["#2ecc71","#f1c40f","#e74c3c","#95a5a6"];

    let legendHTML="";
    labels.forEach((l,i)=>{
        legendHTML+=`<div class="legend-item">
            <div class="legend-color" style="background:${colors[i%colors.length]}"></div>
            ${l}
        </div>`;
    });

    document.getElementById("legend").innerHTML=legendHTML;
}
