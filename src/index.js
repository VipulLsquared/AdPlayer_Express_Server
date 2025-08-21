var express = require("express")
var path = require("path")
var app = express();
var port = 8181;
var RefinedVAST_VAMP = require("./getVastVamp.js");
const { url } = require("inspector");
var config = {
  Vast: {
    adVastUrl1: "https://tv.springserve.com/vast/703046?w=1920&h=1080&cb=%7B%7BCACHEBUSTER%7D%7D&ip=%7B%7BIP%7D%7D&ua=%7B%7BUSER_AGENT%7D%7D&pod_max_dur=%7B%7BPOD_MAX_DUR%7D%7D&pod_ad_slots=%7B%7BPOD_AD_SLOTS%7D%7D&app_bundle=%7B%7BAPP_BUNDLE%7D%7D&app_name=%7B%7BAPP_NAME%7D%7D&app_store_url=%7B%7BAPP_STORE_URL%7D%7D&did=%7B%7BDEVICE_ID%7D%7D",
    adVastUrl2: "https://tv.springserve.com/vast/703055?w=1920&h=1080&cb=%7B%7BCACHEBUSTER%7D%7D&ip=%7B%7BIP%7D%7D&ua=%7B%7BUSER_AGENT%7D%7D&app_bundle=%7B%7BAPP_BUNDLE%7D%7D&app_name=%7B%7BAPP_NAME%7D%7D&app_store_url=%7B%7BAPP_STORE_URL%7D%7D&did=%7B%7BDEVICE_ID%7D%7D",
    adVastUrl3: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_ad_samples&sz=640x480&cust_params=sample_ct%3Dlinear&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&correlator=",
    adVastUrl4: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/single_preroll_skippable&sz=640x480&ciu_szs=300x250%2C728x90&gdfp_req=1&output=vast&unviewed_position_start=1&env=vp&correlator=",
    adVastUrl5: "https://pubads.g.doubleclick.net/gampad/ads?slotname=/21775744923/external/vmap_ad_samples&sz=640x480&ciu_szs=300x250&cust_params=sample_ar%3Dpremidpostpod&url=&unviewed_position_start=1&output=xml_vast3&impl=s&env=vp&gdfp_req=1&ad_rule=0&cue=15000&useragent=PostmanRuntime/7.45.0,gzip(gfe)&vad_type=linear&vpos=midroll&pod=2&mridx=1&rmridx=1&ppos=3&lip=true&min_ad_duration=0&max_ad_duration=30000&vrid=1270234&cmsid=496&video_doc_id=short_onecue&kfa=0&tfcd=0",
    adVastUrl6: "https://pubads.g.doubleclick.net/gampad/ads?slotname=/21775744923/external/vmap_ad_samples&sz=640x480&ciu_szs=300x250&cust_params=sample_ar%3Dpremidpostpod&url=http://127.0.0.1:5501/&unviewed_position_start=1&output=xml_vast3&impl=s&env=vp&gdfp_req=1&ad_rule=0&cue=15000&useragent=Mozilla/5.0+(Windows+NT+10.0%3B+Win64%3B+x64)+AppleWebKit/537.36+(KHTML,+like+Gecko)+Chrome/139.0.0.0+Safari/537.36+Edg/139.0.0.0,gzip(gfe)&vad_type=linear&vpos=midroll&pod=2&mridx=1&rmridx=1&ppos=1&min_ad_duration=0&max_ad_duration=30000&vrid=1270234&cmsid=496&video_doc_id=short_onecue&kfa=0&tfcd=0",
  },
  Vmap: {
    adVmapUrl1: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sar%3Da0f2&ciu_szs=300x250&ad_rule=1&gdfp_req=1&output=vmap&unviewed_posithttpsion_start=1&env=vp&correlator=", //VMAP Session Ad Rule Pre-roll
    adVmapUrl2: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sample_ar%3Dpreonly&ciu_szs=300x250%2C728x90&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&correlator=", //VMAP Pre-roll 
    adVmapUrl3: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sample_ar%3Dpreonlybumper&ciu_szs=300x250&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&correlator=", //VMAP Pre-roll + Bumper
    adVmapUrl4: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sample_ar%3Dpostonly&ciu_szs=300x250&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&correlator=", //VMAP Post-roll
    adVmapUrl5: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sample_ar%3Dpostonlybumper&ciu_szs=300x250&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&correlator=", //VMAP Post-roll + Bumper
    adVmapUrl6: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_skip_ad_samples&sz=640x480&cust_params=sample_ar%3Dmidskiponly&ciu_szs=300x250&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&cmsid=496&vid=short_onecue&correlator=", //VMAP Mid-roll ad pod with 2 skippable ads
    adVmapUrl7: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sample_ar%3Dpremidpost&ciu_szs=300x250&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&cmsid=496&vid=short_onecue&correlator=", //VMAP Pre-, Mid-, and Post-rolls, Single Ads
    adVmapUrl8: "https://pubads.g.doubleclick.net/gampad/ads?iu=/21775744923/external/vmap_ad_samples&sz=640x480&cust_params=sample_ar%3Dpremidpostpod&ciu_szs=300x250&gdfp_req=1&ad_rule=1&output=vmap&unviewed_position_start=1&env=vp&cmsid=496&vid=short_onecue&correlator=", //VMAP - Pre-roll Single Ad, Mid-roll Standard Pod with 3 ads, Post-roll Single Ad

  }
}
var AdParser =  new RefinedVAST_VAMP({url:config.Vmap.adVmapUrl8}) // VMAP
// var AdParser =  new RefinedVAST_VAMP({url:config.Vmap.adVmapUrl1}) // VMAP
// var AdParser =  new RefinedVAST_VAMP({url:config.Vast.adVastUrl1}) // VAST
AdParser.requestAd(AdParser.url)

app.use(express.static(path.join(__dirname, "../public")));

app.listen(port, function () {
  console.log("listening on port " + port)
})

app.get("/getAdJson", (req, res) => {
  console.log("Request received at /getAdJson");
  res.json(AdParser.adObject);
});


