/* Where the videos load from. "" = this website. To use a CDN, put its address here with a / at the end,
   e.g. "https://motionlab-site.pages.dev/". It must have the same /videos and /assets/hero folders. */
window.ML_MEDIA="";

/* Labels for the example shorts. Key = video file name without .mp4.
   server: shown as the card title. views / players: optional results, shown under it.
   Only add real numbers, e.g. views: "26K+ views", players: "5 to 25+ players".
   yt: optional YouTube video ID. Plays that short instead of a file in /videos (it wins over a file with the same name).
   file: optional, play a different file from /videos in this spot (name without .mp4).
   A video with no entry here falls back to "Tier 1 example 1" style labels. */
window.ML_WORK={
  exampletierone1:{server:"Goldified",views:"35K+ views",yt:"9MsajNSA8-s"},
  exampletierone2:{server:"BlazeVanilla"},
  exampletierone3:{server:"MineRefine"},
  exampletierone4:{server:"MineSuperior",file:"exampletierone1"},
  exampletiertwo1:{server:"Minevora",views:"26K+ views",yt:"T0mgWPf6bkc"},
  exampletiertwo2:{server:"Minevora",views:"10K+ views",yt:"JLVwBJPt9dk"},
  exampletiertwo3:{server:"LuxSMP",views:"29K+ views",yt:"Z6S4r5j3LlY"},
  exampletiertwo4:{server:"LuxSMP",views:"28K+ views",yt:"7B9jGR5iitU"},
  exampletiertwo5:{server:"LuxSMP",views:"27K+ views",yt:"atRlW0sDoCY"},
  exampletierthree1:{server:"AngelzMC"},
  exampletierthree2:{server:"AngelzMC"},
  exampletierthree3:{server:"AngelzMC"},
  exampletierthree4:{server:"GrapeMC"},
  exampleroblox1:{server:"Bloxly",views:"27K+ views",yt:"R2BH_B_mDwA"},
  exampleroblox2:{server:"Bloxly",views:"17K+ views",yt:"fZvJWNuUZDs"}
};
