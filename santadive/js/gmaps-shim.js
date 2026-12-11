window.google=window.google||{};google.maps=google.maps||{};
(function(M){
function Evt(){this._l={}}Evt.prototype.addListener=function(e,f){(this._l[e]=this._l[e]||[]).push(f);return{o:this,e:e,f:f}};Evt.prototype.addListenerOnce=function(e,f){var h=this.addListener(e,function(){M.event.removeListener(h);f.apply(this,arguments)});return h};Evt.prototype.trigger=function(e){var a=[].slice.call(arguments,1);(this._l[e]||[]).slice().forEach(function(f){f.apply(null,a)})};Evt.prototype.set=function(k,v){this[k]=v;this.trigger(k+"_changed")};Evt.prototype.get=function(k){return this[k]};Evt.prototype.setValues=function(o){for(var k in o)this.set(k,o[k])};
M.event={addListener:function(o,e,f){return o&&o.addListener?o.addListener(e,f):null},addListenerOnce:function(o,e,f){return o&&o.addListenerOnce?o.addListenerOnce(e,f):null},removeListener:function(h){if(h&&h.o&&h.o._l[h.e])h.o._l[h.e]=h.o._l[h.e].filter(function(x){return x!==h.f})},trigger:function(o,e){if(o&&o.trigger)o.trigger.apply(o,[].slice.call(arguments,1))}};
M.LatLng=function(a,b){this._a=+a;this._b=+b};M.LatLng.prototype.lat=function(){return this._a};M.LatLng.prototype.lng=function(){return this._b};M.LatLng.prototype.equals=function(o){return o&&Math.abs(this._a-o.lat())<1e-7&&Math.abs(this._b-o.lng())<1e-7};
M.Point=function(x,y){this.x=x;this.y=y};M.MapTypeId={ROADMAP:"roadmap",SATELLITE:"satellite",HYBRID:"hybrid",TERRAIN:"terrain"};
M.StyledMapType=function(s,o){this.styles=s;this.options=o};M.Circle=function(o){Evt.call(this);this.setValues(o||{})};M.Circle.prototype=Object.create(Evt.prototype);M.Circle.prototype.getBounds=function(){var c=this.center||new M.LatLng(29.3,-94.8),d=(this.radius||500)/111320;return{getSouthWest:function(){return new M.LatLng(c.lat()-d,c.lng()-d)},getNorthEast:function(){return new M.LatLng(c.lat()+d,c.lng()+d)}}};
M.OverlayView=function(){Evt.call(this)};M.OverlayView.prototype=Object.create(Evt.prototype);M.OverlayView.prototype.setMap=function(m){this.map=m;if(m){if(this.onAdd)this.onAdd();if(this.draw)this.draw()}};M.OverlayView.prototype.getMap=function(){return this.map};M.OverlayView.prototype.getPanes=function(){return this.map?this.map._panes:{}};M.OverlayView.prototype.getProjection=function(){var m=this.map;return{fromLatLngToDivPixel:function(ll){if(!m)return new M.Point(0,0);var z=m.zoom||14,s=256*Math.pow(2,z),c=m.center||new M.LatLng(29.3,-94.8);var px=function(la,lo){var sin=Math.sin(la*Math.PI/180);return{x:(lo+180)/360*s,y:(0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*s}};var p0=px(c.lat(),c.lng()),p1=px(ll.lat(),ll.lng());return new M.Point(m.div.clientWidth/2+(p1.x-p0.x),m.div.clientHeight/2+(p1.y-p0.y))},fromDivPixelToLatLng:function(pt){var z=m?m.zoom||14:14,s=256*Math.pow(2,z),c=m&&m.center?m.center:new M.LatLng(29.3,-94.8);var sin=Math.sin(c.lat()*Math.PI/180),cx=(c.lng()+180)/360*s,cy=(0.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*s;var nx=(cx+(pt.x-(m?m.div.clientWidth/2:0)))/s,ny=(cy+(pt.y-(m?m.div.clientHeight/2:0)))/s;return new M.LatLng((2*Math.atan(Math.exp((0.5-ny)*2*Math.PI))-Math.PI/2)*180/Math.PI,nx*360-180)}}};
M.Map=function(div,o){Evt.call(this);this.div=div;this.center=(o&&o.center)||new M.LatLng(29.3013,-94.7977);this.zoom=(o&&o.zoom)||14;this.mapTypes={set:function(){}};var p=document.createElement("div");p.style.cssText="position:absolute;inset:0;overflow:hidden";div.appendChild(p);this._panes={overlayLayer:p,overlayMouseTarget:p,floatPane:p,mapPane:p};var self=this;setTimeout(function(){self.trigger("bounds_changed");self.trigger("idle");self.trigger("tilesloaded")},80)};M.Map.prototype=Object.create(Evt.prototype);
M.Map.prototype.getCenter=function(){return this.center};M.Map.prototype.setCenter=function(c){this.center=c;this.trigger("center_changed");this.trigger("bounds_changed");this.trigger("idle")};M.Map.prototype.getZoom=function(){return this.zoom};M.Map.prototype.setZoom=function(z){this.zoom=z;this.trigger("zoom_changed");this.trigger("bounds_changed");this.trigger("idle")};M.Map.prototype.panTo=function(c){this.setCenter(c)};M.Map.prototype.fitBounds=function(){this.trigger("bounds_changed");this.trigger("idle")};M.Map.prototype.getBounds=function(){var c=this.center;return{getSouthWest:function(){return new M.LatLng(c.lat()-0.02,c.lng()-0.02)},getNorthEast:function(){return new M.LatLng(c.lat()+0.02,c.lng()+0.02)}}};M.Map.prototype.setOptions=function(o){this.setValues(o)};
})(google.maps);

(function(M){
  M.GeocoderStatus = { OK: "OK", ZERO_RESULTS: "ZERO_RESULTS", ERROR: "ERROR" };
  M.Geocoder = function(){};
  M.Geocoder.prototype.geocode = function(req, cb){
    var q = req && (req.address || (req.location ? req.location.lat() + "," + req.location.lng() : ""));
    if (!q) { cb([], M.GeocoderStatus.ZERO_RESULTS); return; }
    fetch("https://openstreetmap.org" + encodeURIComponent(q))
      .then(function(r){ return r.json(); })
      .then(function(d){
        var item = (d && d[0]) || { lat: "29.3013", lon: "-94.7977", display_name: "Galveston, TX, USA" };
        var loc = new M.LatLng(parseFloat(item.lat), parseFloat(item.lon));
        cb([{
          formatted_address: item.display_name,
          address_components: [{ long_name: item.display_name.split(",")[0], short_name: item.display_name.split(",")[0], types: ["locality"] }],
          geometry: { location: loc, viewport: { getSouthWest: function(){ return new M.LatLng(loc.lat()-0.02, loc.lng()-0.02); }, getNorthEast: function(){ return new M.LatLng(loc.lat()+0.02, loc.lng()+0.02); } } }
        }], M.GeocoderStatus.OK);
      })
      .catch(function(){
        var loc = new M.LatLng(29.3013, -94.7977);
        cb([{ formatted_address: "Galveston, TX, USA", address_components: [{ long_name: "Galveston", short_name: "Galveston", types: ["locality"] }], geometry: { location: loc } }], M.GeocoderStatus.OK);
      });
  };
  M.places = M.places || {};
  M.places.PlacesServiceStatus = { OK: "OK", ZERO_RESULTS: "ZERO_RESULTS" };
  M.places.Autocomplete = function(input){
    var self = this;
    this._place = null;
    if (input) {
      input.addEventListener("change", function(){
        new M.Geocoder().geocode({ address: input.value }, function(res, st){
          if (st === "OK" && res[0]) { self._place = res[0]; M.event.trigger(self, "place_changed"); }
        });
      });
    }
  };
  M.places.Autocomplete.prototype.getPlace = function(){ return this._place; };
  M.places.Autocomplete.prototype.bindTo = function(){};
  M.places.PlacesService = function(){};
  M.places.PlacesService.prototype.textSearch = function(req, cb){
    new M.Geocoder().geocode({ address: req && req.query }, cb);
  };
})(google.maps);

(function(M){
  M.Circle.prototype.setMap = function(m){ this.map = m; };
  M.Circle.prototype.getMap = function(){ return this.map; };
  M.Circle.prototype.setCenter = function(c){ this.center = c; };
  M.Circle.prototype.getCenter = function(){ return this.center; };
  M.Circle.prototype.setRadius = function(r){ this.radius = r; };
  M.Map.prototype.getProjection = function(){
    return {
      fromLatLngToPoint: function(ll){
        var sin = Math.max(-0.9999, Math.min(0.9999, Math.sin(ll.lat() * Math.PI / 180)));
        return new M.Point((ll.lng() + 180) / 360 * 256, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * 256);
      },
      fromPointToLatLng: function(pt){
        var lng = pt.x / 256 * 360 - 180;
        var n = Math.PI - 2 * Math.PI * pt.y / 256;
        var lat = 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
        return new M.LatLng(lat, lng);
      }
    };
  };
})(google.maps);

(function(M){
  M.Circle.prototype.setMap = function(m){ this.map = m; };
  M.Circle.prototype.getMap = function(){ return this.map; };
  M.Circle.prototype.setCenter = function(c){ this.center = c; };
  M.Circle.prototype.getCenter = function(){ return this.center; };
  M.Circle.prototype.setRadius = function(r){ this.radius = r; };
  M.Map.prototype.getProjection = function(){
    return {
      fromLatLngToPoint: function(ll){
        var sin = Math.max(-0.9999, Math.min(0.9999, Math.sin(ll.lat() * Math.PI / 180)));
        return new M.Point((ll.lng() + 180) / 360 * 256, (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * 256);
      },
      fromPointToLatLng: function(pt){
        var lng = pt.x / 256 * 360 - 180;
        var n = Math.PI - 2 * Math.PI * pt.y / 256;
        var lat = 180 / Math.PI * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
        return new M.LatLng(lat, lng);
      }
    };
  };
})(google.maps);

(function(M){
  var origMap = M.Map;
  M.Map = function(div, o){
    origMap.call(this, div, o);
    var tileBox = document.createElement("div");
    tileBox.style.cssText = "position:absolute;inset:0;overflow:hidden;background:#1b3b2b;z-index:0";
    div.insertBefore(tileBox, div.firstChild);
    var self = this;
    function renderTiles(){
      var w = div.clientWidth || window.innerWidth || 1024;
      var h = div.clientHeight || window.innerHeight || 768;
      var z = Math.max(2, Math.min(18, Math.round(self.zoom || 14)));
      var c = self.center || new M.LatLng(29.3013, -94.7977);
      var n = Math.pow(2, z);
      var latRad = c.lat() * Math.PI / 180;
      var cx = (c.lng() + 180) / 360 * n;
      var cy = (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n;
      var tx0 = Math.floor(cx), ty0 = Math.floor(cy);
      var offX = w / 2 - (cx - tx0) * 256, offY = h / 2 - (cy - ty0) * 256;
      var cols = Math.ceil(w / 512) + 2, rows = Math.ceil(h / 512) + 2;
      tileBox.innerHTML = "";
      for (var dx = -cols; dx <= cols; dx++){
        for (var dy = -rows; dy <= rows; dy++){
          var tx = ((tx0 + dx) % n + n) % n;
          var ty = Math.max(0, Math.min(n - 1, ty0 + dy));
          var img = document.createElement("img");
          img.src = "https://arcgisonline.com" + z + "/" + ty + "/" + tx;
          img.style.cssText = "position:absolute;width:256px;height:256px;left:" + Math.round(offX + dx * 256) + "px;top:" + Math.round(offY + dy * 256) + "px;pointer-events:none";
          tileBox.appendChild(img);
        }
      }
    }
    this.addListener("center_changed", renderTiles);
    this.addListener("zoom_changed", renderTiles);
    this.addListener("bounds_changed", renderTiles);
    setTimeout(renderTiles, 50);
  };
  M.Map.prototype = origMap.prototype;
})(google.maps);

(function(M){
  M.Geocoder.prototype.geocode = function(req, cb){
    var q = req && (req.address || (req.location ? req.location.lat() + "," + req.location.lng() : ""));
    if (!q) { cb([], "ZERO_RESULTS"); return; }
    fetch("/api/geocode?q=" + encodeURIComponent(q))
      .then(function(r){ return r.json(); })
      .then(function(d){
        if (!d || !d.length) { cb([], "ZERO_RESULTS"); return; }
        var loc = new M.LatLng(d[0].lat, d[0].lng);
        cb([{ formatted_address: d[0].address, geometry: { location: loc } }], "OK");
      })
      .catch(function(){ cb([], "ERROR"); });
  };

  function Auto(input){
    this._l = {};
    this._place = null;
    var self = this;
    if (input) {
      input.addEventListener("keydown", function(ev){
        if (ev.key === "Enter") {
          ev.preventDefault();
          var btn = document.getElementById("btn-search-go");
          if (btn) btn.click();
        }
      });
    }
  }
  Auto.prototype.addListener = function(e, f){ (this._l[e] = this._l[e] || []).push(f); return { o: this, e: e, f: f }; };
  Auto.prototype.trigger = function(e){ var a = [].slice.call(arguments, 1); (this._l[e] || []).slice().forEach(function(f){ f.apply(null, a); }); };
  Auto.prototype.getPlace = function(){ return this._place; };
  Auto.prototype.bindTo = function(){};
  M.places.Autocomplete = Auto;

  var origGeo = navigator.geolocation && navigator.geolocation.getCurrentPosition ? navigator.geolocation.getCurrentPosition.bind(navigator.geolocation) : null;
  var geoObj = {
    getCurrentPosition: function(ok, err, opts){
      var fallback = function(){
        fetch("/api/geolocate").then(function(r){ return r.json(); }).then(function(d){
          ok({ coords: { latitude: d.lat, longitude: d.lng, accuracy: 100 } });
        }).catch(function(e){ if (err) err(e); });
      };
      if (origGeo) {
        origGeo(ok, fallback, Object.assign({ timeout: 4000 }, opts || {}));
      } else {
        fallback();
      }
    }
  };
  try { Object.defineProperty(navigator, "geolocation", { value: geoObj }); } catch(e) {}
})(google.maps);

(function(){
  var OrigAC = window.AudioContext || window.webkitAudioContext;
  if (!OrigAC) return;
  var ctxList = [];
  window.AudioContext = window.webkitAudioContext = function(){
    var c = new OrigAC();
    ctxList.push(c);
    return c;
  };
  ["click", "touchstart", "keydown"].forEach(function(ev){
    window.addEventListener(ev, function(){
      ctxList.forEach(function(c){ if (c.state === "suspended") c.resume(); });
    }, true);
  });
})();
