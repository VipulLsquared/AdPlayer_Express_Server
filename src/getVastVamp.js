
const { json } = require('express');
var convert = require('xml-js');
function GetRefinedVAST_VAMP(prop) {
  this.url = prop.url
  this.adJson = {};
  this.adObject = {};
  this.Vmap = false;
  this.totalVmapAdBreaks = 0;
  this.curVmapAdBreaks = 0;
}

GetRefinedVAST_VAMP.prototype.requestAd = function (url) {

  const myHeaders = new Headers();
  myHeaders.append("Cookie", "IDE=AHWqTUmIZ9Ffo0BG4-rzqFaq797lZjDd8hYrpxr3HX2peD7kWhc0UXcGFpF7F6XmWrw");
  const requestOptions = {
    method: "GET",
    headers: myHeaders,
    redirect: "follow"
  };

  fetch(url, requestOptions)
    .then((response) => response.text())
    .then((result) => { this.checkVastOrVamp(result) })
    .catch((error) => console.error(error));
}

GetRefinedVAST_VAMP.prototype.checkVastOrVamp = function (xml) {
  var adsJson;
  adsJson = convert.xml2json(xml.toString(), { compact: true, spaces: 2 });
  this.adJson = {};
  if (typeof adsJson === "object") {
    this.adJson = adsJson;
  } else {
    this.adJson = JSON.parse(adsJson);
  }

  if (this.adJson.VAST) {
    console.warn("--------------------------------------------------------Vast Loading")
    // console.log(JSON.stringify(this.adJson))
    this.updateAdObject()
  } else if (this.adJson["vmap:VMAP"] && !this.Vmap) {
    this.Vmap = true;
    console.warn("---------------------------------------------------------Vmap Loading")
    var newAdJson = this.stripNameSpace(this.adJson)
    this.adJson = {}
    this.adJson = newAdJson;
    // console.log(JSON.stringify(this.adJson))
    this.updateAdObject()
  }
}

GetRefinedVAST_VAMP.prototype.stripNameSpace = function (obj) {
  var $self = this;

  if (Array.isArray(obj)) {
    return obj.map(item => $self.stripNameSpace(item)); // ✅ keeps context
  } else if (typeof obj === 'object' && obj !== null) {
    var newObj = {};
    for (var key in obj) {
      const cleanKey = key.includes(':') ? key.split(':')[1] : key;
      newObj[cleanKey] = $self.stripNameSpace(obj[key]);
    }
    return newObj;
  }

  return obj;
};

GetRefinedVAST_VAMP.prototype.updateAdObject = function () {
  if (!this.Vmap) {
    this.adObject = this.adJson;
    return this.adObject
  }

  if (!Array.isArray(this.adJson.VMAP.AdBreak)) {
    console.log("adbreak is not an array.")
    var adBrekArr = []
    adBrekArr.push(this.adJson.VMAP.AdBreak)
    this.adJson.VMAP.AdBreak = adBrekArr
  }

  this.adObject = {
    "VMAP":{
      "pre-roll": [],
      "mid-roll": [],
      "post-roll": []
    }
  }

  this.totalVmapAdBreaks = this.adJson.VMAP.AdBreak.length;
  this.curVmapAdBreaks = 0
  this.UpdateParameter()

}

GetRefinedVAST_VAMP.prototype.UpdateParameter = function () {
  $self =  this
  // console.log(JSON.stringify(this.adJson))
  // console.log(JSON.stringify(this.adJson.VMAP.AdBreak[this.curVmapAdBreaks].AdSource.AdTagURI))
  this.curAd = {}

  // console.log(JSON.stringify(this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]))

  this.curTimeOfset = this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]._timeOffset ? this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]._timeOffset : this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]._attributes.timeOffset
  this.brekType = this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]._breakType ? this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]._breakType : this.adJson.VMAP.AdBreak[this.curVmapAdBreaks]._attributes.breakType
  this.AdtagUrl = this.adJson.VMAP.AdBreak[this.curVmapAdBreaks].AdSource.AdTagURI._cdata.trim()

  this.curAd["_timeOffset"] = this.curTimeOfset;
  this.curAd["brekType"] = this.brekType;
  this.fetchAndUpdateVast(this.AdtagUrl)
}


GetRefinedVAST_VAMP.prototype.fetchAndUpdateVast = function (url) {
  const myHeaders = new Headers();
  // myHeaders.append("Cookie", "IDE=AHWqTUmIZ9Ffo0BG4-rzqFaq797lZjDd8hYrpxr3HX2peD7kWhc0UXcGFpF7F6XmWrw");
  const requestOptions = {
    method: "GET",
    headers: myHeaders,
    redirect: "follow"
  };

  fetch(url, requestOptions)
    .then((response) => response.text())
    .then((result) => {
      let xml = result.toString()
      let VastJson = convert.xml2json(xml.toString(), { compact: true, spaces: 2 });

      if (typeof VastJson != "object") {
        VastJson = JSON.parse(VastJson);
      }
      this.curAd["VAST"] = VastJson.VAST

      if (this.curTimeOfset == "start") {
        this.adObject["VMAP"]["pre-roll"].push(this.curAd)
      }
      else if (this.curTimeOfset == "end") {
        this.adObject["VMAP"]["post-roll"].push(this.curAd)
      }
      else {
        this.adObject["VMAP"]["mid-roll"].push(this.curAd)
      }
      this.fetchNextVast()
    })
    .catch((error) => console.error(error));
}

GetRefinedVAST_VAMP.prototype.fetchNextVast = function () {
  this.curVmapAdBreaks += 1
  if (this.curVmapAdBreaks >= this.totalVmapAdBreaks) {
    console.log("all Vamp Vast Updated in Ad Object")
    // console.log(JSON.stringify(this.adObject))
    return this.adObject
  }
  this.UpdateParameter()
}




module.exports = GetRefinedVAST_VAMP;