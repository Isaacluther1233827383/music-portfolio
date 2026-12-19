// Use an MP4 and a JPEG in media/ with the same name as each id.
const films = [
  {id:'rhodes-solo', title:'Rhodes Solo', category:'Piano & Keys', instrument:'Electric piano', duration:96, alt:'Isaac playing electric piano in a sunlit studio'},
  {id:'smooth-groove', title:'Smooth Groove', category:'Guitar', instrument:'Electric guitar', duration:89, alt:'Isaac playing guitar next to an amplifier in the studio'},
  {id:'nocturne', title:'Nocturne in B Major, Op. 62, No. 1', category:'Piano & Keys', instrument:'Piano', duration:27, alt:'A grand piano on a concert hall stage', detail:'Frédéric Chopin · Practice take', note:'I filmed this while practicing Chopin’s Nocturne in B major. I later recorded the piece professionally, taking on both sides of the session as the pianist and recording engineer.'},
  {id:'rain-drops', title:'Rain Drops', category:'Piano & Keys', instrument:'Piano', duration:77, alt:'Isaac at a grand piano in a dimly lit recording studio'},
  {id:'improvisation', title:'Improvisation', category:'Piano & Keys', instrument:'Keyboard', duration:89, alt:'A close view of both hands improvising on the keyboard'},
  {id:'summer', title:'Summer', category:'Guitar', instrument:'Electric guitar', duration:26, alt:'Isaac playing electric guitar in a wood-paneled studio'},
  {id:'behind-the-recording', title:'Behind the Recording', studio:true, instrument:'Piano', duration:16, tall:true, alt:'A piano session seen through the control room glass', captions:'media/behind-the-recording.vtt'},
  {id:'under-the-stars', title:'Under the Stars', studio:true, instrument:'Piano', duration:14, alt:'A close view of piano hammers at work'},
  {id:'in-the-booth', title:'In the Booth', studio:true, instrument:'Piano & keys', duration:41, tall:true, alt:'Isaac playing keys, framed by the open studio door'}
];
const features = ['rain-drops', 'smooth-groove', 'nocturne'];
const tracks = [
  {
    id:'bajo-las-estrellas', title:'Bajo Las Estrellas', artist:'Luther feat. L’Kid & Ebann',
    version:'Excerpt', seconds:50.74, credits:'Piano, trumpet, co-writing, production, engineering, mixing and mastering',
    note:'I played the piano and recorded every trumpet layer on this track. You can hear them come together in the final chorus.'
  }
];
