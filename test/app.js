/* Costa Rica surf report: core app. Brand-specific text, colours and the action card come from theme.js (window.THEME). */
const VSG = (() => {
  const G = 9.81, FT = 3.28084;

  // Spot profiles. swell = best swell direction (deg, coming from); win = degrees off that
  // direction at which the break stops seeing the swell; off = offshore wind (coming from);
  // tide = preferred tide band, 0 = low, 1 = high; min/max = face height range it works in (ft);
  // k = calibration (tune against what you actually see); pow = powerful/hollow wave.
  // lvl = lowest level that should surf here at all (0 beginner, 1 intermediate, 2 advanced).
  // per = [lo, best, max] swell period profile in s (optional; default favours long period): lo–best is best, up to max can work, over max closes out.
  // epic = smallest face (ft) that can rate Epic (optional). tideOnly = rates Poor whenever the tide is outside its band (optional).
  // low = [smallFt, smallPer, bigFt, bigPer]: at low tide a swell at or under smallFt/smallPer can still rate Fair; over bigFt or bigPer it's Poor (optional).
  // Coordinates are approximate; the forecast grid is 5–25 km, so small errors don't matter.
  const SPOTS = [
    { id:'witch', lvl:1, n:"Witch's Rock", r:'n', lat:10.7934, lon:-85.6765, swell:270, win:85, off:45, tide:[.4,1], min:3, max:10, k:1, pow:1, type:'beach',
      en:'Beach break in Santa Rosa National Park, boat or 4x4 access. Strong offshores in the dry season.', es:'Beach break en el Parque Nacional Santa Rosa, acceso en bote o 4x4. Offshore fuerte en época seca.' },
    { id:'grande', lvl:1, n:'Playa Grande', r:'n', lat:10.3236, lon:-85.8419, swell:255, win:110, off:45, tide:[.4,1], min:2, max:8, k:1, pow:1, type:'beach',
      en:'Consistent sandbars that pick up north and south swells. The main peak gets hollow and heavy, with strong rips.', es:'Bancos de arena consistentes que agarran swell del norte y del sur. El pico principal se pone tubero y pesado, con corrientes fuertes.', cams:[['EarthCam','https://www.earthcam.com/world/costarica/playagrande']] },
    { id:'tamarindo', lvl:0, n:'Tamarindo', r:'n', lat:10.3043, lon:-85.8398, swell:250, win:100, off:90, tide:[.4,1], min:2, max:6, k:.85, pow:0, type:'beach',
      en:'Mellow bay, good for learning. River mouth at the north end.', es:'Bahía tranquila, buena para aprender. Boca del río al norte.',
      cams:[["Witch's Rock Surf Camp",'https://witchsrocksurfcamp.com/tamarindo-live-surf-cams/'],['Iguana Surf','https://iguanasurf.net/tamarindo-surf-cam']] },
    { id:'avellanas', lvl:1, n:'Avellanas', r:'n', lat:10.2275, lon:-85.8376, swell:260, win:90, off:90, tide:[.4,1], min:2, max:10, k:1, pow:0, type:'reef',
      en:'Mix of reef and beach peaks; works at most sizes.', es:'Picos de arrecife y de playa; funciona en casi todos los tamaños.' },
    { id:'negra', lvl:2, n:'Playa Negra', r:'n', lat:10.1950, lon:-85.8305, swell:265, win:75, off:45, tide:[.3,.7], min:3, max:10, k:1, pow:1, type:'reef',
      en:'Hollow right over a shallow rock shelf. Mid tide; dangerously shallow at low.', es:'Derecha tubera sobre una laja de roca poco profunda. Marea media; peligrosamente bajo en marea baja.' },
    { id:'guiones', lvl:0, n:'Nosara · Guiones', r:'n', lat:9.9316, lon:-85.6637, swell:225, win:120, off:90, tide:[0,1], min:2, max:8, k:1, pow:0, type:'beach',
      en:'Long, forgiving beach break that takes almost any swell.', es:'Beach break largo y noble que agarra casi cualquier swell.', cams:[['Moana Surf Resort','https://moanasurfresort.com/live-surf-cam/']] },
    { id:'steresa', lvl:1, n:'Santa Teresa', r:'p', lat:9.6428, lon:-85.1695, swell:225, win:120, off:45, tide:[0,1], min:2, max:10, k:1, pow:0, type:'beach',
      en:'Punchy peaks along a long stretch of beach.', es:'Picos con fuerza a lo largo de una playa larga.', cams:[['Santa Teresa Surf Cam (daily video)','http://www.santateresasurfcam.com']] },
    { id:'malpais', lvl:1, n:'Mal País', r:'p', lat:9.5999, lon:-85.1424, swell:240, win:100, off:90, tide:[0,.45], min:3, max:10, k:1, pow:1, type:'reef',
      en:'Rocky reefs and points; best around low tide.', es:'Arrecifes y puntas de roca; mejor cerca de marea baja.' },
    // ---- Central Pacific, north to south. Locations from Surfline spot pins, Wannasurf and beach listings (see notes);
    //      wave type, level, swell, wind and tide preferences from Wannasurf, Surfline and CostaRicaWaves spot guides. ----
    { id:'caldera', lvl:2, n:'Caldera Jetty', r:'c', lat:9.9225, lon:-84.7159, swell:205, win:60, off:90, tide:[.45,1], min:3, max:8, k:.8, pow:1, type:'jetty',
      en:'Fast, ledgey right off the port jetty at the mouth of the gulf; sand bottom with rocks. Best mid to high tide on a W–SW swell.',
      es:'Derecha rápida y con escalón junto al rompeolas del puerto, en la boca del golfo; fondo de arena con rocas. Mejor de marea media a alta con swell del O–SO.' },
    { id:'barranca', lvl:1, n:'Boca Barranca', aka:'Doña Ana', r:'c', lat:9.9626, lon:-84.7382, swell:200, win:60, off:90, tide:[0,.6], min:3, max:10, k:.8, pow:0, type:'river',
      en:'Long left rivermouth inside the gulf; needs a solid south swell. Murky water. Doña Ana, the left point just to the northeast, can link up with it on big south swells.',
      es:'Izquierda larga en boca de río dentro del golfo; necesita buen swell del sur. Agua turbia. Doña Ana, la punta izquierda al noreste, se puede unir con ella en swells grandes del sur.' },
    { id:'tivives', lvl:1, n:'Tivives', r:'c', lat:9.8701, lon:-84.7038, swell:215, win:85, off:45, tide:[0,1], min:3, max:9, k:1, pow:1, type:'beach',
      en:'Powerful beach break with killer currents: expect to paddle even while sitting. Sets come in fives and sixes; closes out over about 10 ft.',
      es:'Beach break potente con corrientes fuertes: hay que remar aun sentado. Las series vienen de cinco o seis; cierra por encima de unos 10 pies.' },
    { id:'guacalillo', lvl:1, n:'Playa Guacalillo', r:'c', lat:9.8280, lon:-84.6700, swell:215, win:95, off:60, tide:[0,.6], min:3, max:8, k:.9, pow:0, type:'beach',
      en:'Left over sand and some rock by the Peñón de Guacalillo cliffs. Best low and rising tide; strong current. Near the Tárcoles river mouth: watch for crocodiles.',
      es:'Izquierda sobre arena y algo de roca junto al Peñón de Guacalillo. Mejor con marea baja y subiendo; corriente fuerte. Cerca de la boca del Tárcoles: ojo con los cocodrilos.' },
    { id:'escondida', lvl:2, n:'Playa Escondida', aka:'Punta Leona, Escon', r:'c', lat:9.6605, lon:-84.6743, swell:215, win:75, off:45, tide:[0,.5], min:3, max:12, k:1, pow:1, type:'reef',
      en:'Hollow, powerful rights and lefts over sharp reef by Punta Leona. Needs a solid ground swell; best low to mid on a falling tide. Boat from Herradura (about 10–25 min); the beach is private.',
      es:'Derechas e izquierdas tuberas y potentes sobre arrecife filoso junto a Punta Leona. Necesita un buen ground swell; mejor de marea baja a media, bajando. Bote desde Herradura (10 a 25 min); la playa es privada.' },
    { id:'herradura', lvl:2, n:'Herradura · La Isla', aka:'Herradura, The Island', r:'c', lat:9.6351, lon:-84.6616, swell:225, win:60, off:60, tide:[0,.5], min:5, max:12, k:.9, pow:1, type:'reef',
      en:'Left over rocky reef with sand near the island; needs 5–6 ft of W–SW swell to start working. Low to mid tide. Access by boat or a hard 40-minute walk.',
      es:'Izquierda sobre arrecife rocoso con arena cerca de la isla; necesita 5–6 pies de swell del O–SO para empezar. Marea baja a media. Acceso en bote o caminando 40 minutos duros.' },
    { id:'jaco', lvl:0, n:'Jacó', r:'c', lat:9.5986, lon:-84.6216, swell:202, win:100, off:45, tide:[.9,1], tideOnly:1, per:[9,12,16], epic:3, min:2, max:7, k:.85, pow:0, type:'beach',
      en:'Sheltered bay, so it runs smaller than Hermosa on south swells. The north end breaks bigger; the south end is mellower.',
      es:'Bahía protegida: con swell del sur rompe más pequeño que Hermosa. El lado norte rompe más grande; el sur es más tranquilo.',
      cams:[['Tortuga Surf Camp (LocalView)','https://localview.live/en/merchant/tortuga-surf-camp'],['Club del Mar (LocalView)','https://localview.live/en/merchant/club-del-mar-resort-condos']] },
    { id:'rocaloca', lvl:2, n:'Roca Loca', aka:'Perro Fino', r:'c', lat:9.5895, lon:-84.6253, swell:225, win:90, off:45, tide:[.45,1], min:5, max:12, k:1, pow:1, type:'reef',
      en:'Powerful right over rock on the headland just south of Jacó; needs a decent swell (5–6 ft) and mid to high tide. Hidden rocks. Perro Fino, next to it, is a low-tide reef.',
      es:'Derecha potente sobre roca en la punta al sur de Jacó; necesita buen swell (5–6 pies) y marea media a alta. Rocas escondidas. Perro Fino, al lado, es un arrecife de marea baja.' },
    { id:'hermosa', lvl:1, n:'Hermosa North', aka:'Playa Hermosa north end, Terrazas, Backyard, The Tree, Almendro, Hotel Tramonto', r:'c', lat:9.5752, lon:-84.6066, swell:215, win:105, off:60, tide:[.3,.75], low:[4,12,5,14], per:[9,12,16], min:3, max:12, k:1, pow:1, type:'beach',
      en:'The north end of Playa Hermosa, from Terrazas and Backyard down past The Tree (Almendro) to Hotel Tramonto, mid-beach. The punchiest part of Hermosa: fast, hollow, heavy peaks; best around mid tide, and lower tides work on smaller swells. Wind often chops it up around midday, so go early.',
      es:'El extremo norte de Playa Hermosa, desde Terrazas y Backyard, pasando El Almendro (The Tree), hasta el Hotel Tramonto, a mitad de playa. La parte más potente de Hermosa: picos rápidos, tuberos y pesados; mejor con marea media, y con swell pequeño también funciona en marea más baja. El viento suele picarlo cerca del mediodía: mejor temprano.',
      cams:[['Surf Inn Hermosa','https://crsurfcam.com/'],['Backyard Hotel','https://www.backyardhotel.com/surfcam/']] },
    { id:'hermosasur', lvl:1, n:'Hermosa South', aka:'Playa Hermosa south end, Hermosa Palms, Corners, La Curva, Turtle Farm, Tulín river mouth', r:'c', lat:9.5657, lon:-84.5920, rainy:1, swell:215, win:105, off:60, tide:[.4,1], low:[4,12,5,14], per:[9,12,16], min:3, max:12, k:1.3, pow:1, type:'beach',
      en:'The south end of Playa Hermosa, from the middle of Hermosa Palms down past Corners, La Curva and Turtle Farm to the Tulín river mouth: more open to swell, so it runs bigger than the north end, but not quite as punchy. Still a punchy, heavy performance wave, yet the usual first stop for surfers new to Hermosa. Better from mid to high tide. Strong rips; spread out, miles of peaks.',
      es:'El extremo sur de Playa Hermosa, desde la mitad de Hermosa Palms, pasando Corners, La Curva y Turtle Farm, hasta la boca del río Tulín: más abierto al swell, así que suele estar más grande que el norte, pero no tan potente. Sigue siendo una ola potente y pesada de alto rendimiento, pero es la primera parada habitual para quien surfea Hermosa por primera vez. Mejor de marea media a alta. Corrientes fuertes; hay kilómetros de picos para repartirse.' },
    { id:'tusubres', lvl:1, n:'Boca Tusubres', r:'c', lat:9.5347, lon:-84.5551, swell:200, win:100, off:30, tide:[.3,.9], min:3, max:8, k:.95, pow:0, type:'river',
      en:'Rivermouth sandbars between Hermosa and Esterillos; they shift with the river, so check it. Murky after rain.',
      es:'Bancos de arena de boca de río entre Hermosa y Esterillos; cambian con el río, así que revisalo. Agua turbia después de lluvia.' },
    { id:'esterillos', lvl:1, n:'Esterillos Oeste', aka:'Esterillos, El Pico', r:'c', lat:9.5275, lon:-84.4992, swell:195, win:100, off:20, tide:[0,1], min:2, max:8, k:1, pow:0, type:'beach',
      en:'South-facing beach with bits of reef mixing into sand: something for most levels. El Pico, the main A-frame, is a favourite for turns. Rips and rocks.',
      es:'Playa mirando al sur con algo de arrecife y arena: hay algo para casi todos los niveles. El Pico, el pico principal, es ideal para maniobrar. Corrientes y rocas.' },
    { id:'esterilloscentro', lvl:1, n:'Esterillos Centro', aka:'La Felicidad', r:'c', lat:9.5295, lon:-84.4800, swell:195, win:100, off:15, tide:[.35,.85], min:2, max:8, k:1, pow:0, type:'beach',
      en:'Steeper than Oeste, with lefts and rights over sand and deeper water. Best on a mid, incoming tide; onshore wind picks up later in the morning.',
      es:'Más empinado que Oeste, con izquierdas y derechas sobre arena y agua más profunda. Mejor con marea media subiendo; el viento entra más tarde en la mañana.' },
    { id:'esterilloseste', lvl:1, n:'Esterillos Este', r:'c', lat:9.5244, lon:-84.4563, swell:195, win:100, off:10, tide:[.35,.9], min:2, max:9, k:1, pow:0, type:'beach',
      en:'More open to the ocean than Oeste and Centro, so it picks up more swell. Beach break that runs on toward Bejuco.',
      es:'Más abierto al mar que Oeste y Centro, así que agarra más swell. Beach break que sigue hacia Bejuco.',
      cams:[['Esterillos Este (SkylineWebcams)','https://www.skylinewebcams.com/webcam/costa-rica/puntarenas/puntarenas/costa-rica-puntarenas.html']] },
    { id:'bejuco', lvl:1, n:'Playa Bejuco', r:'c', lat:9.5181, lon:-84.4361, swell:200, win:100, off:22, tide:[.4,.9], min:2, max:12, k:1, pow:1, type:'beach',
      en:'Hollow and fast. Rips get strong as the tide drops; best on a filling mid tide.', es:'Rápido y tubero. Las corrientes se ponen fuertes al bajar la marea; mejor con marea media subiendo.' },
    { id:'damas', lvl:1, n:'Boca Damas', aka:'Isla Damas', r:'c', lat:9.4538, lon:-84.2190, swell:205, win:90, off:45, tide:[.3,.8], min:3, max:8, k:.9, pow:0, type:'river',
      en:'Rivermouth by Isla Damas, north of Quepos. Shifting sandbars; murky after rain.',
      es:'Boca de río junto a Isla Damas, al norte de Quepos. Bancos de arena que cambian; agua turbia después de lluvia.' },
    { id:'quepos', lvl:1, n:'Quepos Jetty', r:'c', lat:9.4280, lon:-84.1680, swell:215, win:60, off:80, tide:[0,.4], min:5, max:12, k:.9, pow:0, type:'river',
      en:'Sand-bottom left next to the jetty; needs a solid SW swell and low tide. The marina changed it. Dirty water after rain.', es:'Izquierda con fondo de arena junto al rompeolas; necesita buen swell del SO y marea baja. La marina lo cambió. Agua sucia después de lluvia.' },
    { id:'bombie', lvl:2, n:'Quepos Bombie', r:'c', lat:9.4210, lon:-84.1724, swell:210, win:80, off:60, tide:[0,.6], min:5, max:12, k:1, pow:1, type:'reef',
      en:'Offshore reef bombie near Quepos that needs real size. Little is published about it: go with someone who knows it.',
      es:'Arrecife afuera cerca de Quepos que necesita tamaño de verdad. Hay poca información publicada: andá con alguien que lo conozca.' },
    { id:'playitas', lvl:1, n:'Playitas', r:'c', lat:9.3963, lon:-84.1621, swell:205, win:90, off:70, tide:[.5,1], min:3, max:10, k:.9, pow:0, type:'beach',
      en:'Rocky cove at the north end of Manuel Antonio; best mid to high tide, when rocks exposed at low are hidden. Check it at low tide first. Good for longboards.',
      es:'Caleta rocosa en el extremo norte de Manuel Antonio; mejor de marea media a alta, cuando se tapan las rocas que se ven en marea baja. Revisalo antes en marea baja. Buena para longboard.' },
    { id:'manuel', lvl:0, n:'Manuel Antonio', r:'c', lat:9.3895, lon:-84.1486, swell:200, win:80, off:80, tide:[.5,1], min:2, max:6, k:.8, pow:0, type:'beach',
      en:'Mellow beach break, only really good around high tide, so it gets crowded then. A friendly place for new surfers. Watch the rips.',
      es:'Beach break tranquilo, bueno sobre todo cerca de marea alta, así que se llena a esa hora. Un lugar amable para quien empieza. Ojo con las corrientes.' },
    { id:'elrey', lvl:1, n:'Playa El Rey', r:'c', lat:9.3732, lon:-84.1079, swell:205, win:100, off:45, tide:[.3,.9], min:3, max:9, k:1, pow:0, type:'beach',
      en:'Long, empty beach break south of Manuel Antonio. Remote; bring what you need.',
      es:'Beach break largo y vacío al sur de Manuel Antonio. Alejado; llevá lo que necesités.' },
    { id:'dominical', lvl:2, n:'Dominical', r:'s', lat:9.2542, lon:-83.8688, swell:220, win:100, off:45, tide:[0,1], min:3, max:12, k:1, pow:1, type:'beach',
      en:'Heavy, barrelling beach break with strong rips. Bring more board than you think.', es:'Beach break pesado y tubero con corrientes fuertes. Traé más tabla de la que creés.', cams:[['Dominical (BalticLiveCam)','https://balticlivecam.com/cameras/costa-rica/puntarenas/dominical-beach']] },
    { id:'pavones', lvl:1, n:'Pavones', r:'s', lat:8.3929, lon:-83.1394, swell:200, win:45, off:70, tide:[0,1], min:4, max:15, k:.6, pow:1, type:'point',
      en:'Very long left point inside Golfo Dulce. Needs a big south swell; crowded when it’s on.', es:'Izquierda de punta muy larga dentro del Golfo Dulce. Necesita un swell grande del sur; se llena cuando funciona.' },
  ];
  // Central Pacific first: it's home for every brand so far.
  const REGIONS = [['c',{en:'Central Pacific',es:'Pacífico Central'}],['n','Guanacaste'],['p','Nicoya · Santa Teresa'],['s',{en:'South Pacific',es:'Pacífico Sur'}]];

  const BOARDS = ['soft','long','mid','fish','short','step','gun'];

  const T = {
    en: { app:'Surf Report', sub:'Costa Rica Pacific',  tSpots:'Surf', tMap:'Map', tQuiver:'My quiver', tNews:'News',
      map:{title:'Swell map', note:'Colour is the main swell’s height out at sea; arrows show which way it’s heading. Pins are each break’s rating at that time. Drag to move, pinch to zoom: right in to one beach, or out to the whole Pacific to see where a swell starts.', upd:'Updated', noData:'The swell map isn’t available right now. Check your connection and try again.', tap:'Tap a break or the water for details.', open:'Open report', swell:'Swell', play:'Play', pause:'Pause', time:'Forecast time', now:'now', zin:'Zoom in', zout:'Zoom out', nr:'Not rated for this time', show:'Show', size:'Size', period:'Period', noteP:'Colour is the main swell’s period, the seconds between waves. Long-period groundswell (bright) is easy to follow as it travels out from the storm that made it; press play to watch a pulse move across the ocean.', osm:'Coastline: GSHHG (Wessel & Smith) and Natural Earth.'}, yours:'Your breaks', all:'All Pacific breaks',
      rate:['Flat','Poor','Fair','Good','Epic'], ws:{glassy:'Glassy',off:'Offshore','xoff':'Cross-offshore',cross:'Cross-shore','xon':'Cross-onshore',on:'Onshore'},
      tide:'Tide', rising:'rising', falling:'falling', low:'Low', high:'High', mid:'Mid', water:'Water', wind:'Wind', period:'Period', swell:'Swell',
      primary:'Primary swell', secondary:'Secondary swell', windsea:'Wind waves', next48:'Next 48 hours', week:'7 days', dayTap:'Tap a day for the full report.', hiT:'high', bestAt:'Best around', sessT:'Best sessions (on the tide)', tidesDay:'Tides', tideToday:'Tide', sun:'Sun',
      cams:'Live cams', nearCam:'No cam here yet. Nearest:', noCam:'No public cam found for this break yet.', about:'About the break', back:'All breaks',
      no:{lvl:'Not a break for you yet',big:'Too big for you today'},
      noTxt:{beg:'{s} is not a place to learn. Even at 1–2 ft it has strong rips and a hard shorebreak, and people get into real trouble. Learn somewhere mellower, ideally with an instructor.',
        int:'{s} is for advanced surfers: heavy, hollow waves and strong rips. Build up at mellower breaks first.',
        big:'At {z} today, {s} is past your level. Sit this one out or pick a smaller break.'},
      tryAlt:'Try instead', lvlTag:['', 'Not for beginners', 'Advanced only'],
      gusts:'gusts', swells:'Swells', tomorrow:'Tomorrow', keyBest:'Best tide for this break', keyDark:'Dark', keyTw:'Twilight', bestOn:'Best tide', bestTide:'Best tide', bestSwell:'Best swell', bestWind:'Best wind', worksAt:'Works at', tl:['Low','Mid','High'], tlTo:'to', allTides:'All tides', bestToday:'Best tide', noneToday:'Not in daylight', bestNote:'shaded green', watch:'Swell watch', watchNote:'Days 8 to 16: size and swell only, not rated yet. Each day gets its rating color once it reaches the 7-day report. An early look that often changes.',
      conf:['Looking likely','Possible','Early sign'], alertT:'Swell on the way', alertTxt:'{p}s {dir} swell, around {z} at {s}, from {day}.', noWatch:'No long-range data right now.', watchHere:'Swell watch', keyQ:'What the colors mean', keyTxt:'Bar length is wave size. Color is the rating: size for this break, period, wind and tide. Each day’s color is its best 3-hour session (as good as its weakest hour), with the time shown.', firstLight:'First light', lastLight:'Last light', airT:'Air', uvLvl:['low','moderate','high','very high','extreme'], uvTip:'SPF 50', energy:'Wave power', energyNote:'Offshore swell energy (estimate). Higher means more push in the waves.',
      eLvl:['Weak','Moderate','Solid','Strong','Heavy'], per:'Period',
      boardFor:'Board for today', ideal:'Best fit', fromQuiver:'From your quiver', addBoards:'Add your boards in My quiver for a pick from what you own.',
      level:'Your level', lv:['Beginner','Intermediate','Advanced','Expert'], quiverTitle:'My boards', add:'Add', len:'Length', noLen:'Length: not sure', none:'No boards yet.', remove:'Remove',
      quiverNote:'Your level and boards stay on this phone only.',
      bt:{soft:'Soft-top',long:'Longboard',mid:'Mid-length',fish:'Fish',short:'Shortboard',step:'Step-up',gun:'Gun'},
      why:{small:'Small and soft: float and glide win.',mush:'Weak, lumpy waves: you need volume to get going.',fun:'Fun size and clean: something that turns.',
        size:'Solid and clean: a performance board.',big:'Big and powerful: more length to paddle in early.',huge:'Serious size: a gun to get in and hold your line.',learn:'Learning size: wide, soft and stable.'},
      mud:'Rainy season: river runoff makes the water murky down here. Most people surf the north end until a dry spell clears it.',
      warn:{beg:'Big for your level. Stay in the whitewater or pick a sheltered spot.',int:'Bigger than your comfort zone. Know your exit and watch the rips.',adv:'Heavy conditions. Only if you know this break.'},
      news:'News', newsEmpty:'Nothing posted right now.', shTitle:'Share the app', shText:'Show this code to a friend so they can scan it, or copy the link and send it.', shCopy:'Copy link', shCopied:'Link copied', shSend:'Send…', promo:'Featured',
      adm:{title:'Your promotion', hint:'Whatever you post here replaces the current one for everyone.', tEn:'Title (English)', bEn:'Message (English)', tEs:'Title (Spanish, optional)', bEs:'Message (Spanish, optional)',
        post:'Post', remove:'Remove promotion', saving:'Posting…', posted:'Posted. Customers will see it within about 10 minutes.', removed:'Removed. Customers will stop seeing it within about 10 minutes.',
        need:'Add a title or a message first.', confirmRm:'Tap again to remove it', setup:'Owner setup', keyHint:'One-time setup: paste the key you were given. It stays on this phone only.', key:'Key', saveKey:'Save key', keySaved:'Key saved on this phone.', keyType:'That isn’t the right kind of key. Use a fine-grained key (it starts with github_pat_).',
        changeKey:'Change key', e401:'The key wasn’t accepted. Ask for a new one.', e403:'This key can’t edit this app. Ask for a new one.', eNet:'Couldn’t reach GitHub. Check your connection and try again.', eOther:'Posting failed', preview:'Preview only: nothing is saved.', live:'Live now'}, updated:'Updated', offline:'Offline: showing the last forecast from',
      demo:'Sample data: this preview can’t reach the live forecast. Install the app from its own address to get real conditions.', loading:'Loading forecast…',
      fail:'Couldn’t load the forecast. Check your connection and pull to refresh.', retry:'Try again', install:'Install app',
      attr:'Forecast: Open-Meteo.com (CC BY 4.0). Surf height is estimated from offshore swell; tides are modelled, not from a tide table. Always check the water yourself.',
      noTide:'No tide data for this spot.', sunrise:'Sunrise', sunset:'Sunset', fav:'Add to your breaks', unfav:'Remove from your breaks', now:'Now', today:'Today', yesterday:'Yesterday' },
    es: { app:'Reporte de Surf', sub:'Pacífico de Costa Rica',  tSpots:'Surf', tMap:'Mapa', tQuiver:'Mis tablas', tNews:'Noticias',
      map:{title:'Mapa de swell', note:'El color es la altura del swell principal mar adentro; las flechas muestran hacia dónde va. Los pines son la calificación de cada playa a esa hora. Arrastrá para moverte y pellizcá para acercar: hasta una sola playa, o alejate a todo el Pacífico para ver dónde nace un swell.', upd:'Actualizado', noData:'El mapa de swell no está disponible ahora. Revisá tu conexión e intentá de nuevo.', tap:'Tocá una playa o el mar para ver detalles.', open:'Ver reporte', swell:'Swell', play:'Reproducir', pause:'Pausa', time:'Hora del pronóstico', now:'ahora', zin:'Acercar', zout:'Alejar', nr:'Sin calificación para esta hora', show:'Mostrar', size:'Tamaño', period:'Período', noteP:'El color es el período del swell principal, los segundos entre olas. El swell de fondo de período largo (claro) se sigue fácil mientras viaja desde la tormenta que lo formó; tocá play para ver un pulso cruzar el océano.', osm:'Costa: GSHHG (Wessel y Smith) y Natural Earth.'}, yours:'Tus playas', all:'Todo el Pacífico',
      rate:['Plano','Malo','Regular','Bueno','Épico'], ws:{glassy:'Cristalino',off:'Offshore','xoff':'Cruzado offshore',cross:'Cruzado','xon':'Cruzado onshore',on:'Onshore'},
      tide:'Marea', rising:'subiendo', falling:'bajando', low:'Baja', high:'Alta', mid:'Media', water:'Agua', wind:'Viento', period:'Período', swell:'Swell',
      primary:'Swell principal', secondary:'Swell secundario', windsea:'Mar de viento', next48:'Próximas 48 horas', week:'7 días', dayTap:'Toca un día para ver el reporte completo.', hiT:'máx.', bestAt:'Mejor alrededor de', sessT:'Mejores sesiones (con la marea)', tidesDay:'Mareas', tideToday:'Marea', sun:'Sol',
      cams:'Cámaras en vivo', nearCam:'Aún no hay cámara aquí. La más cercana:', noCam:'No encontramos una cámara pública para esta playa.', about:'Sobre la ola', back:'Todas las playas',
      no:{lvl:'Todavía no es una ola para vos',big:'Muy grande para vos hoy'},
      noTxt:{beg:'{s} no es para aprender. Aun con 1–2 pies tiene corrientes fuertes y una orilla que revienta duro, y la gente se mete en problemas serios. Aprendé en un lugar más tranquilo, idealmente con instructor.',
        int:'{s} es para surfistas avanzados: olas pesadas y tuberas con corrientes fuertes. Agarrá experiencia en playas más tranquilas primero.',
        big:'Con {z} hoy, {s} pasa tu nivel. Mejor no entrar o buscá una playa más pequeña.'},
      tryAlt:'Probá mejor', lvlTag:['', 'No para principiantes', 'Solo avanzados'],
      gusts:'ráfagas', swells:'Swells', tomorrow:'Mañana', keyBest:'Mejor marea para esta playa', keyDark:'Noche', keyTw:'Penumbra', bestOn:'Mejor marea', bestTide:'Mejor marea', bestSwell:'Mejor swell', bestWind:'Mejor viento', worksAt:'Funciona con', tl:['Baja','Media','Alta'], tlTo:'a', allTides:'Todas las mareas', bestToday:'Mejor marea', noneToday:'No hay con luz', bestNote:'sombreado verde', watch:'Vigilancia de swell', watchNote:'Días 8 a 16: solo tamaño y swell, todavía sin calificar. Cada día recibe su color cuando entra al reporte de 7 días. Un primer vistazo que cambia seguido.',
      conf:['Se ve probable','Posible','Primera señal'], alertT:'Viene swell', alertTxt:'Swell del {dir} de {p}s, cerca de {z} en {s}, desde el {day}.', noWatch:'No hay datos de largo plazo por ahora.', watchHere:'Vigilancia de swell', keyQ:'Qué significan los colores', keyTxt:'El largo de la barra es el tamaño de la ola. El color es la calificación: tamaño para esta playa, período, viento y marea. El color de cada día es su mejor sesión de 3 horas (tan buena como su peor hora), con el horario.', firstLight:'Primera luz', lastLight:'Última luz', airT:'Aire', uvLvl:['bajo','moderado','alto','muy alto','extremo'], uvTip:'SPF 50', energy:'Potencia de ola', energyNote:'Energía del swell mar adentro (estimada). Más alta significa olas con más empuje.',
      eLvl:['Débil','Moderada','Sólida','Fuerte','Pesada'], per:'Período',
      boardFor:'Tabla para hoy', ideal:'La ideal', fromQuiver:'De tus tablas', addBoards:'Agregá tus tablas en Mis tablas para elegir entre las que tenés.',
      level:'Tu nivel', lv:['Principiante','Intermedio','Avanzado','Experto'], quiverTitle:'Mis tablas', add:'Agregar', len:'Largo', noLen:'Largo: no sé', none:'Todavía no hay tablas.', remove:'Quitar',
      quiverNote:'Tu nivel y tus tablas se guardan solo en este teléfono.',
      bt:{soft:'Softboard',long:'Longboard',mid:'Mid-length',fish:'Fish',short:'Shortboard',step:'Step-up',gun:'Gun'},
      why:{small:'Pequeño y suave: gana la flotación.',mush:'Olas flojas y picadas: necesitás volumen para arrancar.',fun:'Buen tamaño y limpio: algo que gire.',
        size:'Sólido y limpio: una tabla de performance.',big:'Grande y potente: más largo para remar temprano.',huge:'Tamaño serio: un gun para entrar y aguantar la línea.',learn:'Tamaño para aprender: ancha, suave y estable.'},
      mud:'Temporada de lluvias: el agua del río ensucia esta zona. La mayoría surfea el extremo norte hasta que unos días secos la limpian.',
      warn:{beg:'Grande para tu nivel. Quedate en la espuma o buscá una playa protegida.',int:'Más grande que tu zona de confort. Conocé tu salida y cuidado con las corrientes.',adv:'Condiciones pesadas. Solo si conocés esta ola.'},
      news:'Noticias', newsEmpty:'No hay nada publicado por ahora.', shTitle:'Comparte la app', shText:'Muéstrale este código a un amigo para que lo escanee, o copia el enlace y envíaselo.', shCopy:'Copiar enlace', shCopied:'Enlace copiado', shSend:'Enviar…', promo:'Destacado',
      adm:{title:'Tu promoción', hint:'Lo que publiques acá reemplaza la promoción actual para todos.', tEn:'Título (inglés)', bEn:'Mensaje (inglés)', tEs:'Título (español, opcional)', bEs:'Mensaje (español, opcional)',
        post:'Publicar', remove:'Quitar promoción', saving:'Publicando…', posted:'Publicado. Los clientes lo verán en unos 10 minutos.', removed:'Quitado. Los clientes dejarán de verlo en unos 10 minutos.',
        need:'Agregá un título o un mensaje primero.', confirmRm:'Tocá de nuevo para quitarla', setup:'Configuración del dueño', keyHint:'Configuración única: pegá la clave que te dieron. Se guarda solo en este teléfono.', key:'Clave', saveKey:'Guardar clave', keySaved:'Clave guardada en este teléfono.', keyType:'Ese no es el tipo de clave correcto. Usá una clave fine-grained (empieza con github_pat_).',
        changeKey:'Cambiar clave', e401:'La clave no fue aceptada. Pedí una nueva.', e403:'Esta clave no puede editar esta app. Pedí una nueva.', eNet:'No se pudo conectar con GitHub. Revisá tu conexión e intentá de nuevo.', eOther:'No se pudo publicar', preview:'Solo vista previa: no se guarda nada.', live:'Publicado ahora'}, updated:'Actualizado', offline:'Sin conexión: pronóstico guardado de',
      demo:'Datos de ejemplo: esta vista previa no puede cargar el pronóstico en vivo. Instalá la app desde su propia dirección para ver condiciones reales.', loading:'Cargando pronóstico…',
      fail:'No se pudo cargar el pronóstico. Revisá tu conexión e intentá de nuevo.', retry:'Reintentar', install:'Instalar app',
      attr:'Pronóstico: Open-Meteo.com (CC BY 4.0). La altura de surf se estima del swell mar adentro; la marea es modelada, no de una tabla de mareas. Siempre revisá el mar vos mismo.',
      noTide:'No hay datos de marea para esta playa.', sunrise:'Amanecer', sunset:'Atardecer', fav:'Agregar a tus playas', unfav:'Quitar de tus playas', now:'Ahora', today:'Hoy', yesterday:'Ayer' },
  };

  // Theme overrides: shallow-merge each language's strings.
  const TH = (typeof window !== 'undefined' && window.THEME) || {};
  for (const lg of ['en', 'es']) Object.assign(T[lg], (TH.strings || {})[lg] || {});

  const angDiff = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // Epic only from this far into a break's size range (0 = its min, 1 = its max). Jacó (2-7 ft): 4 ft. Hermosa (3-12 ft): about 6.5 ft.
  const EPIC_POS = 0.4;

  // Komar & Gaughan (1972): Hb = 0.39 g^(1/5) (T H0^2)^(2/5), applied per swell train,
  // with H0 reduced by how squarely the swell hits the break.
  function breaker(H, Tp) { if (!(H > 0) || !(Tp > 0)) return 0; return 0.39 * Math.pow(G, 0.2) * Math.pow(Tp * H * H, 0.4); }
  function exposure(spot, dir) { const d = angDiff(dir, spot.swell); return d >= spot.win ? 0 : Math.cos(d / spot.win * Math.PI / 2); }

  // Long-period boost: Komar & Gaughan undersizes long-period groundswell (Surfline found its own model needed
  // long-period swells about 2 ft bigger). Starts at LP_START s and reaches +LP_GAIN at LP_START + LP_SPAN s.
  // Conservative to start; tune against real sessions at Jacó and Hermosa.
  const LP_START = 13, LP_SPAN = 5, LP_GAIN = 0.3;
  const lpBoost = t => 1 + LP_GAIN * clamp((t - LP_START) / LP_SPAN, 0, 1);
  function surf(spot, comps) {
    let e2 = 0, best = null, bestE = 0;
    for (const c of comps) {
      if (!(c.h > 0) || c.d == null) continue;
      const hb = breaker(c.h * exposure(spot, c.d), c.t) * (c.w ? 0.6 : lpBoost(c.t));
      e2 += hb * hb;
      if (hb > bestE) { bestE = hb; best = c; }
    }
    const hb = Math.sqrt(e2) * spot.k; // metres
    return { lo: hb * 0.5, hi: hb * 0.75, mid: hb * 0.62, lead: best };
  }

  function windState(spot, speed, from) {
    if (speed == null || from == null) return null;
    if (speed < 4) return 'glassy';
    const d = angDiff(from, spot.off);
    return d <= 45 ? 'off' : d <= 80 ? 'xoff' : d <= 110 ? 'cross' : d <= 145 ? 'xon' : 'on';
  }

  function tides(times, sea) {
    const ex = [];
    for (let i = 1; i < sea.length - 1; i++) {
      const a = sea[i - 1], b = sea[i], c = sea[i + 1];
      if (a == null || b == null || c == null) continue;
      const hi = b >= a && b > c, lo = b <= a && b < c;
      if (!hi && !lo) continue;
      const den = a - 2 * b + c; const off = den ? clamp((a - c) / (2 * den), -0.5, 0.5) : 0;
      ex.push({ i: i + off, hi, v: b - (a - c) * off / 4, t: times[i] });
    }
    return ex;
  }
  function tideAt(ex, sea, i) {
    if (sea[i] == null || !ex.length) return null;
    let p = null, n = null;
    for (const e of ex) { if (e.i <= i) p = e; else { n = e; break; } }
    if (!p || !n) { const e = p || n; return { pos: e.hi ? 0.9 : 0.1, rising: !!(n && n.hi) }; }
    const lo = Math.min(p.v, n.v), hi = Math.max(p.v, n.v);
    return { pos: hi > lo ? clamp((sea[i] - lo) / (hi - lo), 0, 1) : 0.5, rising: n.hi };
  }

  // Returns the rating class (0 Flat … 4 Epic). With full = true, returns [class, score]: the score is the
  // unrounded total, used to pick the best hour and session when several hours share a class.
  function rating(spot, s, ws, wspd, tide, period, full) {
    const f = s.mid * FT;
    if (f < 1) return full ? [0, -1] : 0;
    // Size sets the base: below the break's range is at most Fair; inside it, the rating climbs from
    // Fair at the bottom to Good-plus by halfway (pos = 0.5). Clean conditions add on top.
    const pos = (f - spot.min) / (spot.max - spot.min);
    let r = f < spot.min * 0.6 ? 1 : f < spot.min ? 1.6 : f <= spot.max ? 2 + 1.5 * clamp(pos / 0.5, 0, 1) : 2;
    // Period. Default: longer period rates higher. Breaks with their own period profile (per: [lo, best, max]) are
    // rated by it instead. Jacó and Hermosa (Creighton): 12 s and under is best, 13–16 s can work on its day
    // (neutral), over 16 s it's so strong it usually closes out. Under lo is weak, short-period swell.
    if (spot.per) r += period < spot.per[0] ? -0.6 : period <= spot.per[1] ? 0.6 : period <= spot.per[2] ? 0 : -0.8;
    else if (period >= 13) r += 0.6; else if (period < 9) r -= 0.6;
    const wp = { glassy: 1, off: 0.8, xoff: 0.3, cross: -0.6, xon: -1.2, on: -1.8 }[ws] ?? 0;
    r += wp < 0 && wspd < 8 ? wp / 2 : wp;
    // Tide: a small bonus inside the break's best band; outside it, a penalty that grows with distance
    // (-0.5 just outside, up to -1.5 when the tide is far from the band, e.g. dead low at a high-tide break).
    // Off-tide hours rate low on purpose: Creighton judges Jacó by the tide first.
    const td = tide ? Math.max(spot.tide[0] - 0.05 - tide.pos, tide.pos - spot.tide[1] - 0.05, 0) : 0;
    if (tide) r += td === 0 ? 0.3 : -(0.5 + clamp(td / 0.35, 0, 1));
    let out = r < 2 ? 1 : r < 3.5 ? 2 : r < 4.5 ? 3 : 4; // 1 Poor, 2 Fair, 3 Good, 4 Epic (0 = Flat, above)
    if (f < spot.min) out = Math.min(out, 2); // under the break's working size: never better than Fair
    if (spot.epic ? f < spot.epic : pos < EPIC_POS) out = Math.min(out, 3); // Epic needs real size for the break (spot.epic ft where set)
    // Tide first (Creighton): off the break's tide it can't rate well, whatever the wind or swell.
    // Near the band (tide on its way in or out) at most Fair; well away from it, Poor.
    // tideOnly breaks (Jacó): outside the best-tide band it's Poor, full stop.
    if (tide && td > 0) {
      let cap = spot.tideOnly || td > 0.25 ? 1 : 2;
      // low = [smallFt, smallPer, bigFt, bigPer] (Hermosa): on the low-tide side a small, weak swell can still
      // reach Fair, while a big or powerful one hits the shallow bank and closes out (Poor).
      if (spot.low && tide.pos < spot.tide[0]) {
        const [sf, sp, bf, bp] = spot.low;
        if (f > bf || period > bp) cap = 1; else if (f <= sf && period <= sp) cap = 2;
      }
      out = Math.min(out, cap);
    }
    return full ? [out, r] : out;
  }

  // Board suggestion: ideal type for the size, the wave and the surfer, then the closest board they own.
  function board(spot, faceFt, period, ws, wspd, level, quiver) {
    const mush = period < 10 || ((ws === 'on' || ws === 'xon') && wspd >= 8);
    const power = spot.pow || period >= 15;
    let ideal, why, warn = null;
    const f = faceFt;
    if (level === 0) { ideal = 'soft'; why = 'learn'; if (f > 3.5) warn = 'beg'; }
    else if (level === 1) {
      if (f < 2) { ideal = 'long'; why = 'small'; } else if (f < 3) { ideal = 'mid'; why = mush ? 'mush' : 'small'; }
      else if (f < 5) { ideal = mush ? 'mid' : 'fish'; why = mush ? 'mush' : 'fun'; } else { ideal = 'mid'; why = 'big'; if (f > 6) warn = 'int'; }
    } else {
      const ex = level === 3;
      if (f < (ex ? 1.5 : 2)) { ideal = 'long'; why = 'small'; }
      else if (f < 3) { ideal = 'fish'; why = mush ? 'mush' : 'fun'; }
      else if (f < 6) { ideal = mush ? 'fish' : 'short'; why = mush ? 'mush' : 'size'; }
      else if (f < (ex ? 9 : 8)) { ideal = power ? 'step' : 'short'; why = power ? 'big' : 'size'; }
      else if (f < 12) { ideal = 'step'; why = 'big'; if (!ex) warn = 'adv'; }
      else { ideal = 'gun'; why = 'huge'; if (!ex) warn = 'adv'; }
    }
    let pick = null;
    if (quiver && quiver.length) {
      const ti = BOARDS.indexOf(ideal), bigSide = ti >= 4;
      let bd = 99;
      for (const b of quiver) {
        const d = Math.abs(BOARDS.indexOf(b.type) - ti);
        const better = d < bd || (d === bd && pick && (bigSide ? BOARDS.indexOf(b.type) > BOARDS.indexOf(pick.type) : BOARDS.indexOf(b.type) < BOARDS.indexOf(pick.type)));
        if (better) { bd = d; pick = b; }
      }
    }
    return { ideal, why, warn, pick };
  }

  // Offshore wave power (kW per metre of crest), deep-water energy flux P = rho*g^2/(64*pi) * H^2 * T, summed over the swell trains.
  function power(comps) { let p = 0; for (const c of comps) if (c.h > 0 && c.t > 0) p += 0.49 * c.h * c.h * c.t; return p; }

  // Civil twilight (sun 6 degrees below the horizon): minutes between first light and sunrise, from the solar declination.
  function twilightMin(lat, dateStr) {
    const [y, m, d] = dateStr.split('-').map(Number), n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 864e5);
    const dec = 23.44 * Math.sin(2 * Math.PI * (284 + n) / 365) * Math.PI / 180, phi = lat * Math.PI / 180;
    const ha = h0 => Math.acos(clamp((Math.sin(h0 * Math.PI / 180) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)), -1, 1)) * 180 / Math.PI;
    return (ha(-6) - ha(-0.833)) * 4;
  }

  // Safety gate, checked before any board pick: is this break, at this size, OK for this surfer?
  // Face-height caps (ft) by level; powerful breaks get lower caps, and beginners get none there.
  function cap(spot, level) { return (spot.pow ? [0, 4, 8, 99] : [3, 6, 10, 99])[level]; }
  function fit(spot, faceFt, level) {
    if (level < (spot.lvl || 0)) return 'lvl';
    if (faceFt > cap(spot, level)) return 'big';
    return null;
  }

  // Long-range outlook (swell only, no wind or rating): per day, the biggest estimated surf and the swell behind it.
  function buildLong(spot, m) {
    const H = m && m.hourly; if (!H?.time) return null;
    const days = {};
    H.time.forEach((t, i) => {
      const comps = [
        { h: H.swell_wave_height?.[i], t: H.swell_wave_period?.[i], d: H.swell_wave_direction?.[i] },
        { h: H.secondary_swell_wave_height?.[i], t: H.secondary_swell_wave_period?.[i], d: H.secondary_swell_wave_direction?.[i] },
      ];
      const s = surf(spot, comps), d = t.slice(0, 10);
      if (!(s.mid >= 0)) return;
      const r = rating(spot, s, null, 0, null, s.lead ? s.lead.t : 0);
      if (!days[d] || r > days[d].r || (r === days[d].r && s.mid > days[d].s.mid)) days[d] = { d, s, lead: s.lead, r };
    });
    return Object.values(days).sort((a, b) => a.d.localeCompare(b.d));
  }
  // A swell worth flagging: long period (14 s+) and surf well into the break's range. Consecutive days merge into one event.
  function swellEvents(spot, long, today) {
    if (!long) return [];
    const ev = []; let cur = null;
    for (const x of long) {
      const f = x.s.mid * FT, big = x.lead && x.lead.t >= 14 && f >= Math.max(spot.min + 2, 5) && x.d > today;
      if (big) { if (!cur) ev.push(cur = { start: x.d, peak: x }); else if (x.s.mid > cur.peak.s.mid) cur.peak = x; cur.end = x.d; }
      else cur = null;
    }
    return ev;
  }

  // River runoff (spots with rainy:1, e.g. Hermosa South by the Tulín mouth): in the rainy season (June to mid-December)
  // the water turns murky and nobody surfs it, so it rates Poor at most. A dry spell clears it: if under RAIN_MM fell in
  // the previous 72 h, it rates normally. With no rain data in season, assume runoff.
  const RAIN_MM = 15;
  const rainSeason = d => { const mo = +d.slice(5, 7), dd = +d.slice(8, 10); return (mo >= 6 && mo <= 11) || (mo === 12 && dd <= 14); };
  // Build per-hour conditions for one spot from Open-Meteo marine + forecast responses.
  function build(spot, m, w) {
    const H = m.hourly, W = w && w.hourly;
    const wi = {}; if (W) W.time.forEach((t, i) => wi[t] = i);
    const sea = H.sea_level_height_msl || [];
    const ex = tides(H.time, sea);
    const P = W && W.precipitation, cum = [0]; if (P) P.forEach((v, k) => cum.push(cum[k] + (v || 0)));
    const hours = H.time.map((t, i) => {
      const comps = [
        { h: H.swell_wave_height?.[i], t: H.swell_wave_period?.[i], d: H.swell_wave_direction?.[i] },
        { h: H.secondary_swell_wave_height?.[i], t: H.secondary_swell_wave_period?.[i], d: H.secondary_swell_wave_direction?.[i] },
        { h: H.wind_wave_height?.[i], t: H.wind_wave_period?.[i], d: H.wind_wave_direction?.[i], w: 1 },
      ];
      const s = surf(spot, comps);
      const j = wi[t];
      const wspd = j != null ? W.wind_speed_10m[j] : null, wdir = j != null ? W.wind_direction_10m[j] : null, gust = j != null ? W.wind_gusts_10m?.[j] : null;
      const air = j != null ? W.temperature_2m?.[j] ?? null : null;
      const ws = windState(spot, wspd, wdir);
      const tide = tideAt(ex, sea, i);
      const per = s.lead ? s.lead.t : (comps[0].t || 0);
      const mud = !!spot.rainy && rainSeason(t) && (!P || j == null || cum[j + 1] - cum[Math.max(0, j - 71)] >= RAIN_MM);
      return { t, d: t.slice(0, 10), hr: +t.slice(11, 13), s, comps, wspd, wdir, gust, ws, tide, per, sea: sea[i], sst: H.sea_surface_temperature?.[i], air, pow: power(comps),
        mud, ...(([r, sc]) => ({ r: mud ? Math.min(r, 1) : r, sc }))(rating(spot, s, ws, wspd ?? 0, tide, per, true)) };
    });
    return { hours, ex, sun: w && w.daily ? w.daily : null };
  }

  // Deterministic sample data for the preview (and for tests).
  function sample(spot, start) {
    const time = [], sh = [], sp = [], sd = [], h2 = [], p2 = [], d2 = [], wh = [], wp = [], wd = [], sl = [], sst = [], ws = [], wdir = [], wg = [], at = [];
    const base = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 1); // from yesterday, like the live data
    const ph = (spot.lat * 7 + spot.lon) % 3;
    for (let i = 0; i < 192; i++) {
      const dt = new Date(base.getTime() + i * 3600e3), day = i / 24, hr = dt.getHours();
      time.push(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}T${String(hr).padStart(2, '0')}:00`);
      sh.push(+(0.95 + 0.45 * Math.sin(day * 0.9 + 1)).toFixed(2)); sp.push(+(14 + 2.5 * Math.sin(day * 0.7)).toFixed(1)); sd.push(205 + 8 * Math.sin(day));
      h2.push(0.35); p2.push(9); d2.push(255); wh.push(0.2 + (hr > 11 && hr < 18 ? 0.2 : 0)); wp.push(4); wd.push(240);
      sl.push(+(1.3 * Math.cos(2 * Math.PI * (i - 3 - ph) / 12.42)).toFixed(2)); sst.push(29.2);
      const sb = hr >= 11 && hr <= 17; ws.push(sb ? 9 + 3 * Math.sin(day) : 4); wdir.push(sb ? 235 : 40); wg.push(sb ? 15 : 7); at.push(+(25 + 5 * Math.sin((hr - 9) / 24 * 2 * Math.PI)).toFixed(1));
    }
    const daily = { time: [], sunrise: [], sunset: [] };
    for (let k = 0; k < 8; k++) { const d = time[k * 24].slice(0, 10); daily.time.push(d); daily.sunrise.push(d + 'T05:40'); daily.sunset.push(d + 'T17:30'); (daily.uv_index_max ||= []).push(10.5); }
    return [{ hourly: { time, swell_wave_height: sh, swell_wave_period: sp, swell_wave_direction: sd, secondary_swell_wave_height: h2, secondary_swell_wave_period: p2,
      secondary_swell_wave_direction: d2, wind_wave_height: wh, wind_wave_period: wp, wind_wave_direction: wd, sea_level_height_msl: sl, sea_surface_temperature: sst } },
      { hourly: { time, wind_speed_10m: ws, wind_direction_10m: wdir, wind_gusts_10m: wg, temperature_2m: at }, daily }];
  }

  function sampleLong(spot, start) {
    const time = [], sh = [], sp = [], sd = [], base = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    for (let i = 0; i < 16 * 24; i += 3) {
      const dt = new Date(base.getTime() + i * 3600e3), day = i / 24;
      time.push(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}T${String(dt.getHours()).padStart(2, '0')}:00`);
      const pulse = Math.exp(-((day - 11) ** 2) / 3);
      sh.push(+(0.9 + 0.35 * Math.sin(day * 0.9 + 1) + 1.3 * pulse).toFixed(2)); sp.push(+(13 + 5 * pulse).toFixed(1)); sd.push(205 + 8 * Math.sin(day));
    }
    return { hourly: { time, swell_wave_height: sh, swell_wave_period: sp, swell_wave_direction: sd } };
  }

  return { RAIN_MM, rainSeason, cap, fit, power, twilightMin, buildLong, swellEvents, sampleLong, SPOTS, REGIONS, BOARDS, T, angDiff, breaker, exposure, surf, windState, tides, tideAt, rating, board, build, sample, FT };
})();

if (typeof window !== 'undefined') {
  if (!(window.THEME || {}).preview && window.top !== window.self) { document.documentElement.innerHTML = ''; throw new Error('framed'); }
  const { SPOTS, REGIONS, BOARDS, T, build, board, sample, sampleLong, FT, fit, twilightMin, buildLong, swellEvents } = VSG;
  const TH = window.THEME || {}, C = Object.assign({ accent: '#e6237a', tide: '#1f4fd1', now: '#e6237a' }, TH.colors || {});
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem((TH.id || 'surf') + '.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem((TH.id || 'surf') + '.' + k, JSON.stringify(v)); } catch {} },
  };
  const st = {
    lang: store.get('lang', (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en'),
    units: store.get('units', 'ft'), favs: store.get('favs', ['jaco', 'hermosa', 'hermosasur']), level: store.get('level', 2), quiver: store.get('quiver', []),
    ropen: store.get('ropen', []), tday: 0, data: null, demo: false, stamp: null, offline: false, promo: null, err: null, msg: null, busy: false, rmArm: false,
  };
  const t = () => T[st.lang];
  const nm = v => typeof v === 'string' ? v : v[st.lang];

  // ---------- formatting ----------
  const ht = (lo, hi) => {
    if (st.units === 'm') return `${lo.toFixed(1)}–${hi.toFixed(1)}`;
    let a = Math.round(lo * FT), b = Math.round(hi * FT); if (b <= a) b = a + 1; return `${a}–${b}`;
  };
  const hu = () => st.units === 'm' ? 'm' : 'ft';
  const spd = k => k == null ? '–' : st.units === 'm' ? `${Math.round(k * 1.852)} km/h` : `${Math.round(k)} kn`;
  const tmp = c => c == null ? '–' : st.units === 'm' ? `${c.toFixed(1)}°C` : `${Math.round(c * 9 / 5 + 32)}°F`;
  const sw = (h) => st.units === 'm' ? `${h.toFixed(1)} m` : `${(h * FT).toFixed(1)} ft`;
  // Every time people see is 12-hour: "7:38 AM", or "7am" for whole-hour labels (Spanish "7:38 a. m.", "7 a. m.").
  const t12 = (mins, short) => {
    mins = ((Math.round(mins) % 1440) + 1440) % 1440;
    const h = Math.floor(mins / 60), m = mins % 60, es = st.lang === 'es', x = (h % 12) || 12;
    const ap = h < 12 ? (es ? 'a. m.' : 'AM') : (es ? 'p. m.' : 'PM');
    return short && m === 0 ? (es ? `${x} ${ap}` : `${x}${ap.toLowerCase()}`) : `${x}:${String(m).padStart(2, '0')} ${ap}`;
  };
  const hm = s => s ? t12(+s.slice(11, 13) * 60 + +s.slice(14, 16)) : '–';
  // Board lengths offered per type, in inches: [shortest, longest, usual]. One-inch steps.
  const LENS = { soft: [60, 120, 96], long: [102, 144, 108], mid: [80, 102, 90], fish: [58, 78, 68], short: [60, 82, 72], step: [72, 90, 78], gun: [82, 132, 90] };
  const ftIn = n => `${Math.floor(n / 12)}'${n % 12}"`;
  const lenOpts = type => { const [lo, hi, u] = LENS[type] || LENS.soft; let o = `<option value="">${esc(t().noLen)}</option>`;
    for (let n = lo; n <= hi; n++) o += `<option value="${esc(ftIn(n))}"${n === u ? ' selected' : ''}>${ftIn(n)}</option>`; return o; };
  const ymd = d => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
  const dShort = d => new Intl.DateTimeFormat(st.lang, { month: 'short', day: 'numeric' }).format(ymd(d)).replace('.', '');
  const dFull = d => new Intl.DateTimeFormat(st.lang, { weekday: 'long', month: 'short', day: 'numeric' }).format(ymd(d)).replace('.', '');
  const dayName = (d, long) => { const [y, m, dd] = d.split('-').map(Number); return new Intl.DateTimeFormat(st.lang, { weekday: long ? 'long' : 'short' }).format(new Date(y, m - 1, dd)); };
  const compass = d => { const n = st.lang === 'es' ? ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'] : ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']; return n[Math.round(((d % 360) + 360) % 360 / 22.5) % 16]; };
  const arrow = (from, col) => `<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><g transform="rotate(${(from + 180) % 360} 10 10)"><path d="M10 2l5 9h-3.5v7h-3v-7H5z" fill="${col || 'currentColor'}"/></g></svg>`;
  const tideTxt = td => !td ? '–' : `${td.pos < 0.33 ? t().low : td.pos > 0.67 ? t().high : t().mid}, ${td.rising ? t().rising : t().falling}`;
  const eIdx = p => p < 5 ? 0 : p < 15 ? 1 : p < 35 ? 2 : p < 70 ? 3 : 4;
  const swellLine = c => `${sw(c.h)} · <span class="per">${Math.round(c.t)}s</span> · ${arrow(c.d)}${compass(c.d)} ${Math.round(c.d)}°`;
  const swellsOf = h => h.comps.filter(c => c.h > 0.05 && c.t > 0 && c.d != null);
  // Subtle, tap-to-open color key for the rating bars (no script needed).
  const colorKey = () => { const L = t(); return `<details class="ckey"><summary>ⓘ ${esc(L.keyQ)}</summary><p>${esc(L.keyTxt)}</p><div class="ckey-g">${[1, 2, 3, 4, 0].map(r => `<span><i class="r${r}"></i>${esc(L.rate[r])}</span>`).join('')}</div></details>`; };
  const chip = r => `<span class="chip r${r}">${esc(t().rate[r])}</span>`;
  // Costa Rica time, whatever the phone's own time zone (the forecast hours are Costa Rica time too).
  const crNow = () => { const p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Costa_Rica', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(x => { p[x.type] = x.value; }); return p; };
  const local = () => { const p = crNow(); return `${p.year}-${p.month}-${p.day}T${p.hour}:00`; };
  const clock = () => new Intl.DateTimeFormat(st.lang === 'es' ? 'es-CR' : 'en-US', { timeZone: 'America/Costa_Rica', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()); // 7:38 AM

  const boardSVG = (type, col) => {
    const s = { soft: [92, 15, 'r'], long: [96, 12, 'r'], mid: [82, 12.5, 'r'], fish: [62, 14, 'f'], short: [72, 10.5, 'p'], step: [82, 10, 'p'], gun: [94, 9.5, 'p'] }[type] || [72, 11, 'p'];
    const [L, w, n] = s, top = 48 - L / 2, bot = 48 + L / 2, c = 17, rn = n === 'p' ? 0.45 : 1, nl = n === 'p' ? L * 0.38 : L * 0.22;
    const tail = n === 'f' ? `L${c - 6} ${bot} L${c} ${bot - 7} L${c + 6} ${bot}` : `L${c - 3} ${bot} L${c + 3} ${bot}`;
    const d = `M${c} ${top} C${c - w * rn} ${top} ${c - w} ${top + nl * .5} ${c - w} ${top + nl} L${c - w} ${bot - L * .22} C${c - w} ${bot - 5} ${c - 6} ${bot} ${c - 5} ${bot} ${tail}`
      + ` C${c + 6} ${bot} ${c + w} ${bot - 5} ${c + w} ${bot - L * .22} L${c + w} ${top + nl} C${c + w} ${top + nl * .5} ${c + w * rn} ${top} ${c} ${top}Z`;
    return `<svg viewBox="0 0 34 96" aria-hidden="true"><path d="${d}" fill="${col}" stroke="#0b2230" stroke-opacity=".25"/><path d="M${c} ${top + 4}V${bot - 4}" stroke="#fff" stroke-opacity=".6"/></svg>`;
  };

  // ---------- data ----------
  const MV = 'swell_wave_height,swell_wave_period,swell_wave_direction,secondary_swell_wave_height,secondary_swell_wave_period,secondary_swell_wave_direction,wind_wave_height,wind_wave_period,wind_wave_direction,sea_level_height_msl,sea_surface_temperature';
  const TZ = 'America%2FCosta_Rica';
  const arr = j => Array.isArray(j) ? j : [j];
  async function getJSON(u) { const r = await fetch(u, { cache: 'no-store', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status); return r.json(); }
  const BF = ['swell_wave_height', 'swell_wave_period', 'swell_wave_direction', 'secondary_swell_wave_height', 'secondary_swell_wave_period', 'secondary_swell_wave_direction', 'wind_wave_height', 'wind_wave_period', 'wind_wave_direction'];
  const BV = BF.join(',');
  const compsAt = (H, i) => [
    { h: H.swell_wave_height?.[i], t: H.swell_wave_period?.[i], d: H.swell_wave_direction?.[i] },
    { h: H.secondary_swell_wave_height?.[i], t: H.secondary_swell_wave_period?.[i], d: H.secondary_swell_wave_direction?.[i] },
    { h: H.wind_wave_height?.[i], t: H.wind_wave_period?.[i], d: H.wind_wave_direction?.[i], w: 1 }];
  function blend(spot, base, others) {
    const B = base?.hourly; if (!B?.time) return;
    for (const o of others) {
      const O = o?.hourly; if (!O?.time) continue;
      const at = {}; O.time.forEach((t, j) => { at[t] = j; });
      B.time.forEach((t, i) => {
        const j = at[t]; if (j == null || !(O.swell_wave_height?.[j] > 0)) return;
        if (VSG.surf(spot, compsAt(O, j)).hi > VSG.surf(spot, compsAt(B, i)).hi) for (const f of BF) { if (!B[f]) B[f] = []; B[f][i] = O[f]?.[j] ?? null; }
      });
    }
  }
  async function fetchLive() {
    const la = SPOTS.map(s => s.lat).join(','), lo = SPOTS.map(s => s.lon).join(',');
    const [mar, fc] = await Promise.all([
      getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${la}&longitude=${lo}&hourly=${MV}&timezone=${TZ}&forecast_days=7&past_days=1&cell_selection=sea`),
      getJSON(`https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m,temperature_2m,uv_index,precipitation&daily=sunrise,sunset,uv_index_max&wind_speed_unit=kn&timezone=${TZ}&forecast_days=7&past_days=3`),
    ]);
    const M = arr(mar), F = arr(fc), raw = {};
    await Promise.all(SPOTS.map(async (s, i) => {
      let m = M[i];
      // Some coastal cells come back empty from the default model mix: retry with NOAA's 0.16° wave model.
      if (!m?.hourly?.swell_wave_height?.some(v => v != null)) {
        try { m = await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${s.lat}&longitude=${s.lon}&hourly=${MV}&timezone=${TZ}&forecast_days=7&past_days=1&cell_selection=sea&models=ncep_gfswave016`); } catch {}
      }
      raw[s.id] = [m, F[i]];
    }));
    // Model blend: also ask DWD's GWAM and NOAA's GFS-Wave. For each hour at each break, keep the swell data from
    // whichever model gives the biggest surf there, so a swell that any one model sees reaches the report.
    const extra = await Promise.all(['gwam', 'ncep_gfswave025'].map(md => getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${la}&longitude=${lo}&hourly=${BV}&timezone=${TZ}&forecast_days=7&past_days=1&cell_selection=sea&models=${md}`).then(arr).catch(() => null)));
    SPOTS.forEach((s, i) => blend(s, raw[s.id][0], extra.map(e => e && e[i])));
    const LV = 'swell_wave_height,swell_wave_period,swell_wave_direction,secondary_swell_wave_height,secondary_swell_wave_period,secondary_swell_wave_direction';
    for (const q of ['forecast_days=16&models=ncep_gfswave016', 'forecast_days=10&models=meteofrance_wave', 'forecast_days=8']) {
      try { const Lr = arr(await getJSON(`https://marine-api.open-meteo.com/v1/marine?latitude=${la}&longitude=${lo}&hourly=${LV}&timezone=${TZ}&${q}&cell_selection=sea`)); SPOTS.forEach((s, i) => raw[s.id][2] = Lr[i]); break; } catch {}
    }
    return raw;
  }
  function process(raw) { const out = {}; for (const s of SPOTS) { const r = raw[s.id]; if (r && r[0]?.hourly) { out[s.id] = build(s, r[0], r[1]); out[s.id].long = buildLong(s, r[2]); } } return out; }

  // Saved forecast data is tied to how it was fetched and processed. Bump DATA_VERSION whenever that changes
  // (models, blend, sizing) so phones drop the old saved forecast and fetch fresh data at once.
  const DATA_VERSION = 3, DATA_KEY = 'cache-v' + DATA_VERSION;
  try { localStorage.removeItem((TH.id || 'surf') + '.cache'); } catch {} // the old, unversioned saved forecast
  async function load(force) {
    const c = store.get(DATA_KEY, null);
    if (!force && c && Date.now() - c.at < 45 * 60e3) { st.data = process(c.raw); st.stamp = c.at; render(); return; }
    if (!st.data) { $('#view').innerHTML = `<p class="note">${esc(t().loading)}</p>`; }
    try {
      const raw = await fetchLive();
      store.set(DATA_KEY, { at: Date.now(), raw });
      st.data = process(raw); st.stamp = Date.now(); st.demo = false; st.offline = false;
    } catch (e) {
      if (c) { st.data = process(c.raw); st.stamp = c.at; st.offline = true; }
      else { const raw = {}; for (const s of SPOTS) raw[s.id] = [...sample(s, new Date()), sampleLong(s, new Date())]; st.data = process(raw); st.demo = true; st.stamp = Date.now(); }
    }
    render();
  }
  // One featured promotion: { updated, en:{title,body}, es:{title,body} }, or {} when there is none.
  const okPromo = p => p && (p.en?.title || p.en?.body || p.es?.title || p.es?.body) ? p : null;
  async function loadPromo() {
    try { st.promo = okPromo(TH.promo !== undefined ? TH.promo : await getJSON((TH.promoUrl || (TH.promoSrc ? `/${TH.promoSrc.repo}/${TH.promoSrc.file || 'promo.json'}` : 'promo.json')) + '?t=' + Date.now())); }
    catch { st.promo = null; }
    dot(); render();
  }
  const dot = () => { $('#newsdot').style.display = !TH.admin && st.promo && String(st.promo.updated || '') > store.get('seen', '') ? 'block' : 'none'; };

  // ---------- views ----------
  const nowIdx = d => { const k = local(); let i = d.hours.findIndex(h => h.t >= k); return i < 0 ? 0 : i; };
  const daylight = h => h.hr >= 5 && h.hr <= 18;

  function boardCard(spot, h) {
    const gate = fit(spot, h.s.mid * FT, st.level);
    if (gate) return noGoCard(spot, h, gate);
    const b = board(spot, h.s.mid * FT, h.per, h.ws, h.wspd ?? 0, st.level, st.quiver);
    const L = t();
    const own = b.pick ? `${L.bt[b.pick.type]}${b.pick.len ? ' ' + b.pick.len : ''}` : null;
    return `<div class="card"><div class="board">${boardSVG(b.pick ? b.pick.type : b.ideal, C.accent)}<div>
      <div class="note">${esc(L.lv[st.level])}</div>
      <h3>${own ? esc(own) : esc(L.bt[b.ideal])}</h3>
      <p>${esc(L.why[b.why])}${own && b.pick.type !== b.ideal ? ` ${esc(L.ideal)}: ${esc(L.bt[b.ideal])}.` : ''}</p>
      ${!st.quiver.length ? `<p class="note">${esc(L.addBoards)}</p>` : ''}</div></div>
      ${b.warn ? `<div class="warn">${esc(L.warn[b.warn])}</div>` : ''}</div>`;
  }

  const exTime = (d, e) => { const f = Math.floor(e.i), h = d.hours[f]; if (!h) return hm(e.t); const mins = h.hr * 60 + Math.round((e.i - f) * 60); return t12(mins); };
  function altSpot(spot) {
    let best = null, bd = 1e9;
    for (const s of SPOTS) {
      const d = st.data && st.data[s.id]; if (s === spot || !d) continue;
      const x = d.hours[nowIdx(d)]; if (fit(s, x.s.mid * FT, st.level)) continue;
      const dd = Math.hypot(s.lat - spot.lat, (s.lon - spot.lon) * Math.cos(spot.lat * Math.PI / 180));
      if (dd < bd) { bd = dd; best = s; }
    }
    return best;
  }
  function noGoCard(spot, h, gate) {
    const L = t(), alt = altSpot(spot), cta = ctaFor();
    const key = gate === 'big' ? 'big' : st.level === 0 ? 'beg' : 'int';
    const txt = L.noTxt[key].replace('{s}', spot.n).replace('{z}', `${ht(h.s.lo, h.s.hi)} ${hu()}`);
    return `<div class="card nogo" role="alert"><div class="nogo-h"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 19L19 5" stroke="currentColor" stroke-width="2"/></svg>
      <h3>${esc(L.no[gate])}</h3></div><p>${esc(txt)}</p><div class="nogo-a">
      ${alt ? `<a class="btn" href="#spot-${alt.id}">${esc(L.tryAlt)}: ${esc(alt.n)}</a>` : ''}${cta && cta.lesson ? `<a class="btn pri" href="#news">${esc(cta.title)}</a>` : ''}</div></div>`;
  }
  const lvlTag = s => st.level < (s.lvl || 0) ? `<span class="lvltag">${esc(t().lvlTag[Math.min(s.lvl, 2)])}</span>` : '';

  function nextTide(d, i) { const e = d.ex.find(x => x.i > i); return e ? `${e.hi ? t().high : t().low} ${exTime(d, e)}` : '–'; }

  // UV: the day's peak from the forecast, with the usual WHO bands.
  const uvTxt = (d, day) => { const k = d.sun?.uv_index_max ? d.sun.time.indexOf(day) : -1; let u = k >= 0 ? d.sun.uv_index_max[k] : null;
    if (u == null) return ''; u = Math.round(u); const L = t(), b = u < 3 ? 0 : u < 6 ? 1 : u < 8 ? 2 : u < 11 ? 3 : 4; return `UV ${Math.round(u)} ${L.uvLvl[b]}${b >= 2 ? ', ' + L.uvTip : ''}`; };
  // 7-day list. Each day is a button; tapping it opens that day's full readout (at its best daylight hour) under the row.
  // Best session of a day: the 3 consecutive daylight hours whose weakest hour rates highest; ties go to the
  // session with the better overall score (tide and wind lined up), then to bigger surf.
  function bestWindow(hs) {
    const n = Math.min(3, hs.length); let win = null;
    for (let i = 0; i + n <= hs.length; i++) {
      const w = hs.slice(i, i + n); if (w[n - 1].hr - w[0].hr !== n - 1) continue;
      const r = Math.min(...w.map(x => x.r)), sc = w.reduce((a, x) => a + (x.sc ?? x.r), 0) / n, size = Math.max(...w.map(x => x.s.hi));
      if (!win || r > win.r || (r === win.r && (sc > win.sc + 1e-9 || (Math.abs(sc - win.sc) < 1e-9 && size > win.size)))) win = { r, sc, size, w };
    }
    if (!win) { const b = hs.reduce((a, x) => x.r > a.r || (x.r === a.r && (x.sc ?? 0) > (a.sc ?? 0)) ? x : a); win = { r: b.r, sc: b.sc, size: b.s.hi, w: [b] }; }
    return win;
  }
  // "6–9am", "11am–2pm" (Spanish: "6–9 a. m.").
  function hourSpan(a, b) {
    const es = st.lang === 'es', ap = h => (h % 24) < 12 ? (es ? ' a. m.' : 'am') : (es ? ' p. m.' : 'pm'), x = h => (h % 12) || 12;
    return ap(a) === ap(b) ? `${x(a)}–${x(b)}${ap(b)}` : `${x(a)}${ap(a)}–${x(b)}${ap(b)}`;
  }
  // "5:25–8:10 AM", "11:40 AM–2:05 PM", or "Now–8:10 AM" for a session that's on right now.
  const sRange = x => x.now ? `${t().now}–${t12(x.b * 60)}` : tRange(x.a, x.b);
  function tRange(a, b) {
    const A = t12(a * 60), B = t12(b * 60), i = A.indexOf(' '), j = B.indexOf(' ');
    return A.slice(i) === B.slice(j) ? `${A.slice(0, i)}–${B}` : `${A}–${B}`;
  }
  // A day's surf sessions: the daylight windows when the tide is in the break's best band (tide decides the time).
  // Each one is rated by the best hour inside it, so wind and size still set its color. Breaks that work on all
  // tides, or days whose good tide falls outside daylight, use the best 3-hour stretch instead.
  function daySessions(spot, d, dd, hs) {
    if (spot.tide[0] <= 0.05 && spot.tide[1] >= 0.95) return null;
    const tw = bestWindows(spot, d, dd); if (!tw || !tw.length) return null;
    const better = (x, m) => x.r > m.r || (x.r === m.r && ((x.sc ?? 0) > (m.sc ?? 0) || ((x.sc ?? 0) === (m.sc ?? 0) && x.s.hi > m.s.hi)));
    let out = tw.map(([a, b]) => {
      const mid = (a + b) / 2, inH = hs.filter(x => x.hr + 0.5 >= a && x.hr + 0.5 <= b);
      const pool = inH.length ? inH : [hs.reduce((m, x) => Math.abs(x.hr + 0.5 - mid) < Math.abs(m.hr + 0.5 - mid) ? x : m)];
      const best = pool.reduce((m, x) => better(x, m) ? x : m);
      return { a, b, r: best.r, sc: best.sc ?? 0, best };
    });
    // Today: a session that's on right now reads "Now–…", and sessions already over drop off (unless all are over).
    if (dd === local().slice(0, 10)) {
      const p = crNow(), nowH = +p.hour + +p.minute / 60, left = out.filter(x => x.b > nowH);
      if (left.length) out = left;
      out.forEach(x => { x.now = x.a <= nowH && nowH < x.b; });
    }
    return out;
  }
  function daysBlock(spot, d) {
    const L = t(), h = d.hours[nowIdx(d)];
    const allDays = [...new Set(d.hours.map(x => x.d))], ti = Math.max(0, allDays.indexOf(h.d)), days = allDays.slice(Math.max(0, ti - 1), ti + 7);
    const maxHi = Math.max(...d.hours.filter(daylight).map(x => x.s.hi), 0.3);
    return days.map(dd => {
      const hs = d.hours.filter(x => x.d === dd && daylight(x)); if (!hs.length) return '';
      // The day's color is its best 3-hour session, rated by the weakest hour in it, so a day only shows Good
      // when conditions hold for a real session (not one glassy hour at dawn). Size and the tap-open readout
      // come from the best hour inside that session.
      const sess = daySessions(spot, d, dd, hs);
      let r, best, label;
      if (sess) {
        const top = sess.reduce((m, x) => x.r > m.r || (x.r === m.r && x.sc > m.sc) ? x : m);
        r = top.r; best = top.best; label = sess.slice(0, 2).map(x => `${L.rate[x.r]} ${sRange(x)}`).join(' · ');
      } else {
        const sh = hs.filter(h => h.hr >= 6 && h.hr <= 17), win = bestWindow(sh.length ? sh : hs);
        best = win.w.reduce((a, b) => b.r > a.r || (b.r === a.r && (b.sc ?? 0) > (a.sc ?? 0)) ? b : a); r = win.r;
        label = `${L.rate[win.r]} ${hourSpan(win.w[0].hr, win.w[win.w.length - 1].hr + 1)}`;
      }
      const lo = best.s.lo, hi = best.s.hi, open = st.dopen === dd;
      return `<button type="button" class="d${open ? ' open' : ''}" data-day="${esc(dd)}" aria-expanded="${open}"><span class="dl${dd < h.d ? ' past' : ''}">${esc(dd === h.d ? L.today : dd < h.d ? L.yesterday : dayName(dd))}<small>${esc(dShort(dd))}</small></span><div><div class="track"><div class="fill r${r}" style="width:${Math.max(6, hi / maxHi * 100).toFixed(0)}%"></div></div></div>
        <span class="num" style="text-align:end">${ht(lo, hi)} ${hu()} <i class="chev">${open ? '▴' : '▾'}</i></span><span></span><small class="note"><b>${esc(label)}</b>${best.s.lead && !(sess && sess.length > 1) ? ` · ${esc(L.swell)} ${Math.round(best.s.lead.t)}s ${compass(best.s.lead.d)}` : ''}</small></button>${open ? dayPanel(spot, d, dd, best, hs, sess) : ''}`;
    }).join('');
  }
  function dayPanel(spot, d, dd, h, hs, sess) {
    const L = t(), airs = hs.map(x => x.air).filter(x => x != null), airHi = airs.length ? Math.max(...airs) : null;
    const ex = d.ex.filter(e => d.hours[Math.floor(e.i)]?.d === dd).map(e => `${e.hi ? L.high : L.low} ${exTime(d, e)}`).join(' · ');
    const top = sess ? `<div class="dtop"><b>${esc(L.sessT)}</b></div>${sess.map(x => `<div class="dtop sess"><span>${esc(sRange(x))} · <span class="num">${ht(x.best.s.lo, x.best.s.hi)} ${hu()}</span></span> ${chip(x.r)}</div>`).join('')}`
      : `<div class="dtop"><b>${esc(L.bestAt)} ${t12(h.hr * 60, true)} · <span class="num">${ht(h.s.lo, h.s.hi)} ${hu()}</span></b> ${chip(h.r)}</div>`;
    return `<div class="dpanel">${top}
      <div class="row">
        <span><b>${esc(L.wind)}</b>${h.wdir != null ? arrow(h.wdir) : ''} ${esc(L.ws[h.ws] || '–')} · ${spd(h.wspd)}${h.wdir != null ? ' ' + compass(h.wdir) : ''}${h.gust != null ? `, ${esc(L.gusts)} ${spd(h.gust)}` : ''}</span>
        <span class="wide"><b>${esc(L.swells)}</b>${swellsOf(h).slice(0, 3).map(c => `<span class="sl">${swellLine(c)}</span>`).join('') || '–'}</span>
        <span class="wide"><b>${esc(L.tidesDay)}</b>${esc(ex || '–')}<span class="sl">${esc(L.bestTide)}: ${esc(tideWords(spot))}</span></span>
        <span><b>${esc(L.water)}</b>${tmp(h.sst)}</span>
        <span><b>${esc(L.airT)}</b>${esc(L.hiT)} ${tmp(airHi)}${uvTxt(d, dd) ? ` · ${esc(uvTxt(d, dd))}` : ''}</span>
        <span><b>${esc(L.energy)}</b>${Math.round(h.pow)} kW/m · ${esc(L.eLvl[eIdx(h.pow)])}</span>
      </div></div>`;
  }
  function heroCard(spot, d, link) {
    const i = nowIdx(d), h = d.hours[i], L = t();
    return `<${link ? `a href="#spot-${spot.id}"` : 'div'} class="hero">
      <div class="when">${esc(L.now)} <span class="num" data-clock>${clock()}</span> · ${esc(dFull(h.d))}</div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><h2>${esc(spot.n)}</h2><div style="opacity:.85;font-size:14px">${esc(nm(REGIONS.find(r => r[0] === spot.r)[1]))}</div>${lvlTag(spot)}</div>
      ${link ? chip(h.r) : `<button class="star" id="star" aria-label="${esc(st.favs.includes(spot.id) ? L.unfav : L.fav)}">${st.favs.includes(spot.id) ? '★' : '☆'}</button>`}</div>
      <div class="big num">${ht(h.s.lo, h.s.hi)}<small>${hu()}</small></div>
      ${link ? '' : `<div>${chip(h.r)}</div>`}
      <div class="row">
        <span><b>${esc(L.wind)}</b>${h.wdir != null ? arrow(h.wdir) : ''} ${esc(L.ws[h.ws] || '–')} · ${spd(h.wspd)}${h.wdir != null ? ' ' + compass(h.wdir) : ''}${h.gust != null ? `, ${esc(L.gusts)} ${spd(h.gust)}` : ''}</span>
        <span class="wide"><b>${esc(L.swells)}</b>${swellsOf(h).slice(0, link ? 1 : 3).map(c => `<span class="sl">${swellLine(c)}</span>`).join('') || '–'}</span>
        <span><b>${esc(L.tide)}</b>${esc(tideTxt(h.tide))} · ${esc(nextTide(d, i))}${link ? '' : `<span class="sl">${esc(L.bestTide)}: ${esc(tideWords(spot))}${inBand(spot, h.tide) && !(spot.tide[0] <= 0.05 && spot.tide[1] >= 0.95) ? ' ✓' : ''}</span>`}</span>
        <span><b>${esc(L.water)}</b>${tmp(h.sst)}</span>
        ${link ? '' : `<span><b>${esc(L.airT)}</b>${tmp(h.air)}${uvTxt(d, h.d) ? ` · ${esc(uvTxt(d, h.d))}` : ''}</span>`}
        ${link ? '' : `<span><b>${esc(L.energy)}</b>${Math.round(h.pow)} kW/m · ${esc(L.eLvl[eIdx(h.pow)])}</span>`}
      </div>${h.mud ? `<div class="warn">${esc(L.mud)}</div>` : ''}</${link ? 'a' : 'div'}>`;
  }

  function promoCard(p, short) {
    const L = t(), o = st.lang === 'en' ? 'es' : 'en', x = { title: p[st.lang]?.title || p[o]?.title || '', body: p[st.lang]?.body || p[o]?.body || '' };
    return `<article class="card ann"><div class="tag">${esc(L.promo)}</div>${x.title ? `<h3>${esc(x.title)}</h3>` : ''}${x.body && !short ? `<p>${esc(x.body)}</p>` : ''}${short && !x.title && x.body ? `<p>${esc(x.body.slice(0, 90))}${x.body.length > 90 ? '…' : ''}</p>` : ''}</article>`;
  }

  function footer() {
    const L = t(), d = st.stamp ? new Date(st.stamp) : null;
    const when = d ? `${d.toLocaleDateString(st.lang)} ${t12(d.getHours() * 60 + d.getMinutes())}` : '';
    return `<footer>${st.offline ? esc(L.offline) : esc(L.updated)} ${esc(when)}${/\.$/.test(when) ? '' : '.'} ${esc(L.attr)} <a href="https://open-meteo.com/" rel="noreferrer">open-meteo.com</a>
      ${installEvt ? `<p><button class="btn pri" id="inst">${esc(L.install)}</button></p>` : ''}</footer>`;
  }

  const daysAhead = d => { const [y, m, dd] = d.split('-').map(Number), n = new Date(); return Math.round((new Date(y, m - 1, dd) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
  const confIdx = d => { const k = daysAhead(d); return k <= 7 ? 0 : k <= 10 ? 1 : 2; };
  const dayLabel = d => { const [y, m, dd] = d.split('-').map(Number); return new Intl.DateTimeFormat(st.lang, { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(y, m - 1, dd)); };
  // Swell alert: the soonest big swell at the person's first favourite break (Jacó if none).
  function swellAlert(link) {
    const L = t(), sid = st.favs.find(id => st.data[id]) || 'jaco', spot = SPOTS.find(s => s.id === sid), d = st.data[sid];
    if (!spot || !d) return '';
    const e = swellEvents(spot, d.long, local().slice(0, 10))[0]; if (!e) return '';
    const p = e.peak, c = confIdx(e.start);
    const txt = L.alertTxt.replace('{p}', Math.round(p.lead.t)).replace('{dir}', compass(p.lead.d)).replace('{z}', `${ht(p.s.lo, p.s.hi)} ${hu()}`).replace('{s}', spot.n).replace('{day}', dayLabel(e.start));
    return `<${link ? `a href="#spot-${spot.id}"` : 'div'} class="card alert"><div class="tag">${esc(L.alertT)} · <span class="cf c${c}">${esc(L.conf[c])}</span></div><p>${esc(txt)}</p></${link ? 'a' : 'div'}>`;
  }
  function watchCard(spot, d) {
    const L = t(), today = local().slice(0, 10);
    const far = (d.long || []).filter(x => daysAhead(x.d) >= 7);
    if (!far.length) return `<p class="note">${esc(L.noWatch)}</p>`;
    const mx = Math.max(...far.map(x => x.s.hi), 0.3), big = new Set(swellEvents(spot, d.long, today).flatMap(e => far.filter(x => x.d >= e.start && x.d <= e.end).map(x => x.d)));
    return `<div class="card days watch">${far.map(x => `<div class="d${big.has(x.d) ? ' big' : ''}"><span>${esc(dayName(x.d))} ${+x.d.slice(8)}</span><div class="track"><div class="fill tba" style="width:${Math.max(6, x.s.hi / mx * 100).toFixed(0)}%"></div></div>
      <span class="num" style="text-align:end">${ht(x.s.lo, x.s.hi)} ${hu()}</span><span></span><small class="note">${x.lead ? `${Math.round(x.lead.t)}s ${compass(x.lead.d)}` : ''}${big.has(x.d) ? ' · ' + esc(L.conf[confIdx(x.d)]) : ''}</small></div>`).join('')}</div><p class="note">${esc(L.watchNote)}</p>`;
  }

  function spotRow(s) {
    const L = t(), d = st.data[s.id], x = d.hours[nowIdx(d)];
    return `<a href="#spot-${s.id}"><span class="nm">${esc(s.n)} ${lvlTag(s)}</span><span class="rt"><span class="num">${ht(x.s.lo, x.s.hi)} ${hu()}</span>${chip(x.r)}</span>
          <span class="sub">${x.s.lead ? `${Math.round(x.s.lead.t)}s ${compass(x.s.lead.d)} · ` : ''}${x.wdir != null ? arrow(x.wdir) : ''} ${esc(L.ws[x.ws] || '–')} · ${spd(x.wspd)} · ${esc(tideTxt(x.tide))}</span></a>`;
  }
  function vSpots() {
    const L = t(), D = st.data;
    let h = '';
    h += swellAlert(true);
    if (st.promo) h += `<a href="#news" style="text-decoration:none;color:inherit;display:block;margin-bottom:16px">${promoCard(st.promo, true)}</a>`;
    const favs = SPOTS.filter(s => st.favs.includes(s.id) && D[s.id]);
    if (favs.length) h += `<h2 class="sec">${esc(L.yours)}</h2><div class="fav">${favs.map(s => heroCard(s, D[s.id], true)).join('')}</div>`;
    h += `<h2 class="sec">${esc(L.all)}</h2>`;
    for (const [r, label] of REGIONS) {
      const ss = SPOTS.filter(s => s.r === r && D[s.id]);
      if (!ss.length) continue;
      h += `<details class="reg" data-reg="${esc(r)}"${st.ropen.includes(r) ? ' open' : ''}><summary><span>${esc(nm(label))}</span><small>${ss.length}</small><i class="chev" aria-hidden="true">▾</i></summary><div class="list">${ss.map(spotRow).join('')}</div></details>`;
    }
    return h + footer();
  }

  const hrs = s => { const [a, b] = s.slice(11, 16).split(':').map(Number); return a + b / 60; };
  const fmtH = x => t12(x * 60);
  function light(spot, d, day) {
    const k = d.sun ? d.sun.time.indexOf(day) : -1; if (k < 0) return null;
    const tw = twilightMin(spot.lat, day) / 60, sr = hrs(d.sun.sunrise[k]), ss = hrs(d.sun.sunset[k]);
    return { fl: sr - tw, sr, ss, ll: ss + tw };
  }
  // A break's preferred tide band (0 = low, 1 = high) in words, e.g. "Mid to high".
  function tideWords(spot) {
    const L = t(), [a, b] = spot.tide;
    if (a <= 0.05 && b >= 0.95) return L.allTides;
    const lo = a < 0.25 ? 0 : a < 0.6 ? 1 : 2, hi = b > 0.75 ? 2 : b > 0.4 ? 1 : 0;
    return lo === hi ? L.tl[lo] : `${L.tl[lo]} ${L.tlTo} ${L.tl[hi].toLowerCase()}`;
  }
  const inBand = (spot, td) => td && td.pos >= spot.tide[0] - 0.05 && td.pos <= spot.tide[1] + 0.05;
  // Tide position (0 = low, 1 = high) at hour x of a day, worked out from the high and low tide times themselves
  // (a half-cosine from each low to the next high), so the best-tide windows line up with the tide times shown.
  function tidePosAt(d, day, x) {
    const i0 = d.hours.findIndex(h => h.d === day && h.hr === 0); if (i0 < 0) return null;
    const gi = i0 + x; let p = null, n = null;
    for (const e of d.ex) { if (e.i <= gi) p = e; else { n = e; break; } }
    if (!p || !n || p.hi === n.hi) return null;
    const c = 0.5 - 0.5 * Math.cos(Math.PI * (gi - p.i) / (n.i - p.i));
    return { pos: p.hi ? 1 - c : c };
  }
  // A day's stretches of daylight (first light to last light) when the tide is in the break's best band, to 5 minutes.
  function bestWindows(spot, d, day) {
    const lt = light(spot, d, day); if (!lt) return null;
    const hs = d.hours.filter(h => h.d === day && h.tide);
    const near = x => { const k = Math.floor(x), h0 = hs.find(h => h.hr === k), h1 = hs.find(h => h.hr === k + 1) || h0; if (!h0) return null;
      return { pos: h0.tide.pos + (h1.tide.pos - h0.tide.pos) * (x - k) }; };
    const at = x => tidePosAt(d, day, x) || near(x), w = []; let s = null;
    for (let k = Math.ceil(lt.fl * 12); k / 12 <= lt.ll + 1e-9; k++) {
      const x = k / 12, ok = inBand(spot, at(x)), last = (k + 1) / 12 > lt.ll + 1e-9;
      if (ok && s == null) s = x;
      if ((!ok || last) && s != null) { const e = ok ? Math.min(x, lt.ll) : x - 1 / 12; if (e - s >= 0.5) w.push([s, e]); s = null; }
    }
    return w;
  }
  function tideBlock(spot, d) {
    const L = t(), ds = [...new Set(d.hours.map(x => x.d))], today = local().slice(0, 10), ti = Math.max(0, ds.indexOf(today));
    const tabs = [[-1, L.yesterday], [0, L.today], [1, L.tomorrow]].filter(([o]) => ds[ti + o]);
    const off = tabs.some(([o]) => o === st.tday) ? st.tday : 0, day = ds[ti + off];
    const w = bestWindows(spot, d, day), lt = light(spot, d, day), allT = spot.tide[0] <= 0.05 && spot.tide[1] >= 0.95;
    return `<div class="seg tdays">${tabs.map(([o, lab]) => `<button data-tday="${o}" aria-pressed="${o === off}">${esc(lab)}</button>`).join('')}</div>
      ${tideSVG(d, day, spot)}
      <div class="tkey">${allT ? '' : `<span><i style="background:var(--r4);opacity:.45"></i>${esc(L.keyBest)}</span>`}<span><i style="background:currentColor;opacity:.25"></i>${esc(L.keyDark)}</span><span><i style="background:currentColor;opacity:.12"></i>${esc(L.keyTw)}</span></div>
      ${w == null ? '' : `<p class="besttide"><b>${esc(L.bestToday)} (${esc(tideWords(spot))}):</b> ${w.length ? w.map(([a, b]) => `${fmtH(a)}–${fmtH(b)}`).join(', ') + (allT ? '' : ` · <span class="note">${esc(L.bestNote)}</span>`) : esc(L.noneToday)}</p>`}
      ${lt ? `<div class="sun4"><span><b>${esc(L.firstLight)}</b>${fmtH(lt.fl)}</span><span><b>${esc(L.sunrise)}</b>${fmtH(lt.sr)}</span><span><b>${esc(L.sunset)}</b>${fmtH(lt.ss)}</span><span><b>${esc(L.lastLight)}</b>${fmtH(lt.ll)}</span></div>` : ''}`;
  }
  function tideSVG(d, day, spot) {
    const idx = d.hours.map((h, i) => [h, i]).filter(([h]) => h.d === day && h.sea != null);
    if (idx.length < 6) return `<p class="note">${esc(t().noTide)}</p>`;
    const vals = idx.map(([h]) => h.sea), mn = Math.min(...vals), mx = Math.max(...vals), W = 360, H = 130, pad = 18;
    const x = k => pad + k / 23 * (W - 2 * pad), y = v => H - 38 - (v - mn) / ((mx - mn) || 1) * (H - 66), clampX = v => Math.min(W - pad, Math.max(pad, v));
    const pts = idx.map(([h], k) => `${x(h.hr).toFixed(1)},${y(h.sea).toFixed(1)}`).join(' ');
    const now = local(); const ni = idx.find(([h]) => h.t === now);
    const ex = d.ex.filter(e => d.hours[Math.floor(e.i)]?.d === day);
    const lt = spot && light(spot, d, day), band = (a, b, op) => b > a ? `<rect x="${x(a).toFixed(1)}" y="0" width="${(x(b) - x(a)).toFixed(1)}" height="${H - 10}" fill="currentColor" opacity="${op}"/>` : '';
    return `<svg viewBox="0 0 ${W} ${H + 10}" role="img" aria-label="${esc(t().tideToday)}">
      ${lt ? band(0, lt.fl, .13) + band(lt.fl, lt.sr, .06) + band(lt.ss, lt.ll, .06) + band(lt.ll, 23, .13) : ''}
      ${spot && !(spot.tide[0] <= 0.05 && spot.tide[1] >= 0.95) ? (bestWindows(spot, d, day) || []).map(([a, b]) => `<rect x="${x(a).toFixed(1)}" y="0" width="${(x(b) - x(a)).toFixed(1)}" height="${H - 10}" fill="var(--r4)" opacity=".22"/>`).join('') : ''}
      <polygon points="${x(idx[0][0].hr)},${H - 10} ${pts} ${x(idx[idx.length - 1][0].hr)},${H - 10}" fill="${C.tide}" fill-opacity=".18"/>
      <polyline points="${pts}" fill="none" stroke="${C.tide}" stroke-width="2.5"/>
      ${ex.map(e => { const f = Math.floor(e.i), xx = clampX(x(d.hours[f].hr + e.i - f)), yy = y(e.v); return `<circle cx="${xx}" cy="${yy}" r="3.5" fill="${C.tide}"/><text x="${Math.min(W - 44, Math.max(44, xx))}" y="${e.hi ? Math.max(12, yy - 8) : yy + 16}" text-anchor="middle" font-size="12" fill="currentColor">${esc((e.hi ? t().high : t().low) + ' ' + exTime(d, e))}</text>`; }).join('')}
      ${ni ? `<line x1="${x(ni[0].hr)}" x2="${x(ni[0].hr)}" y1="8" y2="${H - 10}" stroke="${C.now}" stroke-width="2"/>` : ''}
      ${[0, 6, 12, 18].map(hh => `<text x="${x(hh)}" y="${H + 6}" text-anchor="middle" font-size="12" fill="currentColor" opacity=".6">${t12(hh * 60, true)}</text>`).join('')}
    </svg>`;
  }

  function nearestCam(spot) {
    let best = null, bd = 1e9;
    for (const s of SPOTS) { if (s === spot || !s.cams) continue; const dd = Math.hypot(s.lat - spot.lat, (s.lon - spot.lon) * Math.cos(spot.lat * Math.PI / 180)) * 111; if (dd < bd) { bd = dd; best = s; } }
    return bd < 60 ? [best, Math.round(bd)] : null;
  }

  function vSpot(id) {
    const spot = SPOTS.find(s => s.id === id), d = st.data[id], L = t();
    if (!spot || !d) return vSpots();
    const i = nowIdx(d), h = d.hours[i];
    const next = d.hours.slice(i, i + 48).filter(daylight);
    const allDays = [...new Set(d.hours.map(x => x.d))], ti = Math.max(0, allDays.indexOf(h.d)), days = allDays.slice(Math.max(0, ti - 1), ti + 7);
    const maxHi = Math.max(...d.hours.filter(daylight).map(x => x.s.hi), 0.3);
    const sun = d.sun ? d.sun.time.indexOf(h.d) : -1;
    const near = !spot.cams && nearestCam(spot);
    let o = `<a class="back" href="#spots">‹ ${esc(L.back)}</a>${heroCard(spot, d, false)}
      <h2 class="sec">${esc(L.boardFor)}</h2>${boardCard(spot, h)}
      <h2 class="sec">${esc(L.next48)}</h2><div class="hours">${next.map(x => {
        const bh = Math.max(6, x.s.hi / maxHi * 64);
        return `<div class="h"><span>${x.d === h.d ? '' : esc(dayName(x.d)) + ' '}${t12(x.hr * 60, true)}</span><b class="num">${ht(x.s.lo, x.s.hi)}</b>
          <div class="barbox"><div class="bar r${x.r}" style="height:${bh.toFixed(0)}px"></div></div>
          <span class="per" title="${esc(L.per)}">${x.s.lead ? Math.round(x.s.lead.t) + 's' : '–'}</span><span class="note">${x.s.lead ? compass(x.s.lead.d) : ''}</span>
          <span>${x.wdir != null ? arrow(x.wdir) : ''}${x.wspd != null ? Math.round(st.units === 'm' ? x.wspd * 1.852 : x.wspd) : '–'}</span>
          <span class="note${inBand(spot, x.tide) ? ' tgood' : ''}">${x.tide ? (x.tide.rising ? '↑' : '↓') + Math.round(x.tide.pos * 100) + '%' : ''}</span></div>`;
      }).join('')}</div>
      <h2 class="sec">${esc(L.week)}</h2><p class="note" style="margin:-4px 0 8px">${esc(L.dayTap)}</p><div class="card days" id="daysbox">${daysBlock(spot, d)}</div>${colorKey()}
      <h2 class="sec">${esc(L.watch)}</h2>${watchCard(spot, d)}
      <h2 class="sec">${esc(L.swell)}</h2><div class="grid2">${[[L.primary, h.comps[0]], [L.secondary, h.comps[1]], [L.windsea, h.comps[2]]].map(([lab, c]) =>
        `<div class="kv"><b>${esc(lab)}</b><span class="num">${c.h != null ? sw(c.h) : '–'}${c.t != null ? ` <span class="per">@ ${Math.round(c.t)}s</span>` : ''}</span><small>${c.d != null ? arrow(c.d) + ' ' + compass(c.d) + ' ' + Math.round(c.d) + '°' : ''}</small></div>`).join('')}
        <div class="kv"><b>${esc(L.energy)}</b><span class="num">${Math.round(h.pow)} kW/m</span><small>${esc(L.eLvl[eIdx(h.pow)])}</small></div></div>
      <p class="note">${esc(L.energyNote)}</p>
      <h2 class="sec">${esc(L.tideToday)}</h2><div class="card tide" id="tidebox">${tideBlock(spot, d)}</div>
      <h2 class="sec">${esc(L.cams)}</h2>`;
    if (spot.cams) o += `<div class="cams">${spot.cams.map(([n, u]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">▶ ${esc(n)}</a>`).join('')}</div>`;
    else if (near) o += `<p class="note">${esc(L.nearCam)} ${esc(near[0].n)} (${near[1]} km)</p><div class="cams">${near[0].cams.map(([n, u]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">▶ ${esc(n)}</a>`).join('')}</div>`;
    else o += `<p class="note">${esc(L.noCam)}</p>`;
    const ftr = st.units === 'm' ? `${(spot.min / FT).toFixed(1)}–${(spot.max / FT).toFixed(1)} m` : `${spot.min}–${spot.max} ft`;
    o += `<h2 class="sec">${esc(L.about)}</h2><div class="grid2 best">
        <div class="kv"><b>${esc(L.bestTide)}</b><span>${esc(tideWords(spot))}</span></div>
        <div class="kv"><b>${esc(L.bestSwell)}</b><span>${arrow(spot.swell)} ${compass(spot.swell)}</span></div>
        <div class="kv"><b>${esc(L.bestWind)}</b><span>${arrow(spot.off)} ${compass(spot.off)}</span><small>${esc(L.ws.off)}</small></div>
        <div class="kv"><b>${esc(L.worksAt)}</b><span class="num">${ftr}</span></div></div>
      <div class="card" style="margin-top:10px"><p style="margin:0">${esc(spot[st.lang])}</p></div>`;
    return o + footer();
  }

  function vQuiver() {
    const L = t();
    return `<h2 class="sec" style="margin-top:4px">${esc(L.level)}</h2><div class="seg" id="lvl">${L.lv.map((x, i) => `<button data-i="${i}" aria-pressed="${st.level === i}">${esc(x)}</button>`).join('')}</div>
      <h2 class="sec">${esc(L.quiverTitle)}</h2><div class="qv">${st.quiver.length ? st.quiver.map((b, i) => `<div class="b"><span><b>${esc(L.bt[b.type])}</b> ${esc(b.len || '')}</span><button class="btn" data-del="${i}">${esc(L.remove)}</button></div>`).join('') : `<p class="empty">${esc(L.none)}</p>`}</div>
      <form class="form" id="addf"><select id="btype" aria-label="Type">${BOARDS.map(b => `<option value="${b}">${esc(L.bt[b])}</option>`).join('')}</select>
      <select id="blen" aria-label="${esc(L.len)}">${lenOpts('soft')}</select><button class="btn pri" type="submit">${esc(L.add)}</button></form>
      <p class="note">${esc(L.quiverNote)}</p>`;
  }

  function vNews() {
    const L = t();
    if (st.promo && !TH.admin) store.set('seen', String(st.promo.updated || ''));
    $('#newsdot').style.display = 'none';
    const c = ctaFor();
    let o = c ? ctaCard(c) : '';
    if (TH.admin) return vAdmin(); // owner sees the form first; the order card is for customers
    return o + `<h2 class="sec" style="margin-top:4px">${esc(L.news)}</h2>${st.promo ? promoCard(st.promo) : `<p class="empty">${esc(L.newsEmpty)}</p>`}` + shareCard();
  }
  // Share block at the very end of the Promo tab: QR to scan off the screen, plus the link to copy or send.
  function shareCard() {
    const L = t(), u = TH.share; if (!u) return '';
    return `<h2 class="sec">${esc(L.shTitle)}</h2><div class="card share"><p class="note">${esc(L.shText)}</p>
      <img class="qr" src="${esc(TH.shareQr || 'share-qr.svg')}" alt="QR code: ${esc(u)}" width="220" height="220">
      <input id="shurl" readonly value="${esc(u)}" aria-label="Link">
      <div class="nogo-a"><button class="btn pri" type="button" id="shcopy">${esc(st.copied ? L.shCopied : L.shCopy)}</button>
      ${navigator.share ? `<button class="btn" type="button" id="shsend">${esc(L.shSend)}</button>` : ''}</div></div>`;
  }

  // ---------- owner app: one promotion slot, saved to promo.json in the GitHub repo ----------
  function vAdmin() {
    const L = t(), A = L.adm, key = store.get('adminKey', ''), d = st.draft || {};
    const f = (id, lab, v, big, max) => `<label class="fld"><span>${esc(lab)}</span>${big ? `<textarea id="${id}" maxlength="${max}" rows="4">${esc(v)}</textarea>` : `<input id="${id}" maxlength="${max}" value="${esc(v)}">`}</label>`;
    const msg = st.msg ? `<p class="admmsg ${st.msg[0]}" role="status">${esc(st.msg[1])}</p>` : '';
    if (!key && !TH.preview) return `<h2 class="sec" style="margin-top:4px">${esc(A.setup)}</h2><form class="card adm" id="keyf"><p class="note">${esc(A.keyHint)}</p>
      <label class="fld"><span>${esc(A.key)}</span><input id="akey" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="btn pri" type="submit">${esc(A.saveKey)}</button></form>${msg}`;
    return `<h2 class="sec" style="margin-top:4px">${esc(A.title)}</h2>
      ${st.promo ? `<div class="live"><span class="note">${esc(A.live)}</span>${promoCard(st.promo)}</div>` : ''}
      <form class="card adm" id="promof"><p class="note">${esc(A.hint)}${TH.preview ? ' ' + esc(A.preview) : ''}</p>
      ${f('pTe', A.tEn, d.pTe ?? '', false, 80)}${f('pBe', A.bEn, d.pBe ?? '', true, 400)}${f('pTs', A.tEs, d.pTs ?? '', false, 80)}${f('pBs', A.bEs, d.pBs ?? '', true, 400)}
      <div class="nogo-a"><button class="btn pri" type="submit" ${st.busy ? 'disabled' : ''}>${esc(st.busy ? A.saving : A.post)}</button>
      ${st.promo ? `<button class="btn" type="button" id="prm" ${st.busy ? 'disabled' : ''}>${esc(st.rmArm ? A.confirmRm : A.remove)}</button>` : ''}</div></form>${msg}
      ${TH.preview ? '' : `<p><button class="btn" type="button" id="chkey" style="min-height:36px;font-size:13px">${esc(A.changeKey)}</button></p>`}`;
  }
  // The promo lives in its own small data repo (TH.promoSrc.repo), never the app's repo, so the owner's key
  // can only change promo text and can't alter the app itself. The owner is read from the <owner>.github.io address.
  function ghTarget() {
    const m = location.hostname.match(/^([a-z0-9-]+)\.github\.io$/i), src = TH.promoSrc || {};
    if (m && src.repo) return { owner: m[1], repo: src.repo, file: src.file || 'promo.json' };
    return TH.gh ? Object.assign({ file: 'promo.json' }, TH.gh) : null;
  }
  const b64 = s => { const b = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < b.length; i += 0x8000) r += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(r); };
  async function savePromo(obj) {
    if (TH.preview) return;
    const g = ghTarget(), key = store.get('adminKey', ''); if (!g || !key) throw new Error('403');
    const url = `https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}/contents/${encodeURIComponent(g.file)}`;
    const h = { Authorization: `Bearer ${key}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    let sha; const cur = await fetch(url, { headers: h, cache: 'no-store' });
    if (cur.ok) sha = (await cur.json()).sha; else if (cur.status !== 404) throw new Error(String(cur.status));
    const r = await fetch(url, { method: 'PUT', headers: h, body: JSON.stringify({ message: obj.updated ? 'Update promotion' : 'Remove promotion', content: b64(JSON.stringify(obj, null, 2) + '\n'), ...(sha ? { sha } : {}) }) });
    if (!r.ok) throw new Error(String(r.status));
  }
  async function publish(obj, okMsg) {
    const A = t().adm; st.busy = true; st.msg = null; st.rmArm = false; render();
    try { await savePromo(obj); st.promo = okPromo(obj); st.draft = null; st.msg = ['ok', okMsg]; }
    catch (e) { const s = e.message; st.msg = ['bad', s === '401' ? A.e401 : (s === '403' || s === '404') ? A.e403 : /^\d+$/.test(s) ? `${A.eOther} (${s})` : A.eNet]; }
    st.busy = false; render();
  }

  // Theme action card, e.g. { lesson:false, href, tel:'26432643', hours:[Sun..Sat, '' = closed], en:{title,text,note,button,callLabel,today,closed}, es:{...} }
  function ctaFor() { const c = TH.cta; if (!c) return null; const x = c[st.lang] || c.en; return Object.assign({ href: c.href, tel: c.tel, hours: c.hours, lesson: !!c.lesson }, x); }
  function ctaCard(c) {
    const h = c.hours ? c.hours[new Date().getDay()] : null;
    return `<div class="book"><h3>${esc(c.title)}</h3>${c.text ? `<p>${esc(c.text)}</p>` : ''}
      ${c.tel ? `<a class="tel" href="tel:${esc(c.tel)}">${c.callLabel ? `<small>${esc(c.callLabel)}</small>` : ''}${esc(c.note || c.tel)}</a>` : c.note ? `<p>${esc(c.note)}</p>` : ''}
      ${c.hours ? `<p class="hrs">${h ? `${esc(c.today)} ${esc(h)}` : esc(c.closed)}</p>` : ''}
      ${c.href ? `<a class="btn pri" href="${esc(c.href)}" target="_blank" rel="noopener noreferrer">${esc(c.button)}</a>` : ''}</div>`;
  }

  // ---------- render + events ----------
  let installEvt = null;
  // ---------- swell map ----------
  // Data comes from the surf-map repo on the same site. A GitHub Action pulls Open-Meteo Marine (primary swell) every 6 hours:
  // map.json covers Central America (0.5°, 3-hour steps), basin.json the whole Pacific (3°, 6-hour steps, loaded only once
  // someone zooms out that far). land.json is the coastline (GSHHG full resolution along Costa Rica, Natural Earth elsewhere),
  // basin_land.json the Pacific rim. Longitudes run continuously west of -180 so the Pacific isn't cut at the date line.
  const MAP_BASE = '/surf-map/';
  const MPAL = [[0, [11, 26, 58]], [2, [31, 58, 138]], [4, [91, 42, 160]], [6, [163, 42, 156]], [8, [224, 69, 123]], [11, [247, 146, 108]], [15, [255, 227, 189]]]; // swell height in ft → colour
  const MCS = Math.cos(9.5 * Math.PI / 180), MKMAX = 8000, BASIN_BOX = [-208, -60, -70, 57];
  // Atlantic side (Gulf of Mexico, Caribbean), painted over so Pacific colour never smears across the isthmus; it runs over land, which is drawn on top.
  const ATL = new Path2D(); [[-100, 62], [-100, 19.5], [-96.5, 18.5], [-94.5, 17], [-91.5, 16], [-89, 14.7], [-87.3, 13.9], [-86.2, 12.5], [-85.4, 11.3], [-84.3, 10.3], [-83.4, 9.6],
    [-82.3, 8.95], [-80.8, 8.75], [-79.7, 9.25], [-78.5, 9.3], [-77.2, 8.3], [-76, 7.6], [-74, 6], [-60, 6], [-60, 62]].forEach(([x, y], i) => i ? ATL.lineTo(x, -y) : ATL.moveTo(x, -y)); ATL.closePath();
  const mp = { R: null, B: null, at: 0, busy: false, err: false, bBusy: false, bTried: 0 };
  st.map = { frame: null, view: null, play: false, sel: null, layer: store.get('mlayer', 'h') }; // layer: h = swell size, p = swell period
  const mScale = v => st.map.layer === 'p' ? (v.per == null ? null : (v.per - 6) / 14 * 15) : v.h * FT; // both on the palette's 0–15 range (period 6–20 s)
  const mpal = ft => { if (ft <= MPAL[0][0]) return MPAL[0][1]; for (let i = 1; i < MPAL.length; i++) if (ft <= MPAL[i][0]) { const [a, A] = MPAL[i - 1], [b, B] = MPAL[i], u = (ft - a) / (b - a); return A.map((v, k) => Math.round(v + (B[k] - v) * u)); } return MPAL[MPAL.length - 1][1]; };
  const mMs = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), +s.slice(11, 13));
  const ringsPath = rings => { const P = new Path2D(); rings.forEach(r => { r.forEach(([x, y], i) => i ? P.lineTo(x, -y) : P.moveTo(x, -y)); P.closePath(); }); return P; };
  // One swell layer: grid, bytes, sea lookup and a colour fill that runs up under the coast (the ATL mask keeps it off the Atlantic side).
  function mkLayer(m) {
    const g = m.grid, n = m.pts.length, bin = atob(m.data), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const N = g.rows * g.cols, sea = new Int32Array(N).fill(-1); m.pts.forEach(([r, c], p) => { sea[r * g.cols + c] = p; });
    const cell = Int32Array.from(sea); (m.skip || []).forEach(([r, c]) => { cell[r * g.cols + c] = -2; });
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const i = r * g.cols + c; if (cell[i] !== -1) continue; let best = -1, bd = 9;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) { const rr = r + dr, cc = c + dc; if (rr < 0 || cc < 0 || rr >= g.rows || cc >= g.cols) continue;
        const j = rr * g.cols + cc, d = dr * dr + dc * dc; if (sea[j] >= 0 && d < bd) { bd = d; best = sea[j]; } }
      cell[i] = best;
    }
    return { m, g, n, bytes, sea, cell, t0: mMs(m.t0), stepH: m.stepH, frames: m.frames, box: [g.lon0, g.lat0, g.lon0 + (g.cols - 1) * g.step, g.lat0 + (g.rows - 1) * g.step], hk: null, hc: null };
  }
  // the layer's own frame for a map time (the whole-Pacific layer has 6-hour steps and may come from an earlier run)
  const lFrame = (L, time) => { const k = Math.round((mMs(time) - L.t0) / (L.stepH * 3600e3)); return k >= 0 && k < L.frames ? k : -1; };
  const mVal = (L, k, p) => { const o = k * 3 * L.n, h = L.bytes[o + p], per = L.bytes[o + L.n + p], d = L.bytes[o + 2 * L.n + p];
    return h === 255 ? null : { h: h / 10, per: per === 255 ? null : per, dir: d === 255 ? null : d * 2 }; };
  const mHt = m => st.units === 'm' ? m.toFixed(1) : String(Math.round(m * FT));
  async function mapLoad(force) {
    if (mp.busy || (!force && mp.R && Date.now() - mp.at < 30 * 60e3)) return;
    mp.busy = true;
    try {
      const [land, m] = await Promise.all([mp.land ? Promise.resolve(mp.land) : getJSON(MAP_BASE + 'land.json'), getJSON(MAP_BASE + 'map.json')]);
      const R = mkLayer(m), times = [...Array(m.frames)].map((_, k) => new Date(R.t0 + k * m.stepH * 3600e3).toISOString().slice(0, 13) + ':00');
      Object.assign(mp, { land, R, times, landP: mp.landP || ringsPath(land.land), at: Date.now(), err: false });
      if (!mp.bordP) { const P = new Path2D(); land.borders.forEach(l => l.forEach(([x, y], i) => i ? P.lineTo(x, -y) : P.moveTo(x, -y))); mp.bordP = P; }
      if (st.map.frame == null || st.map.frame >= times.length) { const now = local(); let f = 0; times.forEach((x, k) => { if (x <= now) f = k; }); st.map.frame = f; }
      if (mp.B && force) { mp.B = null; mp.bTried = 0; }
    } catch (e) { mp.err = !mp.R; }
    mp.busy = false;
  }
  async function basinLoad() {
    if (mp.B || mp.bBusy || Date.now() - mp.bTried < 60e3) return; mp.bBusy = true; mp.bTried = Date.now();
    try { const [bl, b] = await Promise.all([mp.bLand ? Promise.resolve(mp.bLand) : getJSON(MAP_BASE + 'basin_land.json'), getJSON(MAP_BASE + 'basin.json')]);
      mp.bLand = bl; mp.bLandP = mp.bLandP || ringsPath(bl.land); mp.B = mkLayer(b); mapDraw(); } catch (e) {}
    mp.bBusy = false;
  }
  function heatCanvas(L, k) {
    const key = k + st.map.layer; if (L.hk === key) return L.hc;
    const g = L.g, cv = L.hc || (L.hc = document.createElement('canvas')); cv.width = g.cols; cv.height = g.rows;
    const cx = cv.getContext('2d'), im = cx.createImageData(g.cols, g.rows);
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const p = L.cell[r * g.cols + c]; if (p < 0) continue; const v = mVal(L, k, p); if (!v) continue; const sc = mScale(v); if (sc == null) continue;
      const [R, G, B] = mpal(sc), o = ((g.rows - 1 - r) * g.cols + c) * 4;
      im.data[o] = R; im.data[o + 1] = G; im.data[o + 2] = B; im.data[o + 3] = 255;
    }
    cx.putImageData(im, 0, 0); L.hk = key; return cv;
  }
  // View: centre lon/lat and k = screen px per degree of latitude (longitude shrunk by cos 9.5°, a flat map centred on Costa Rica).
  const kFit = (W, box) => W / ((box[2] - box[0]) * MCS);
  function mClamp(W, H) {
    const v = st.map.view, b = BASIN_BOX; H = H || W;
    v.k = Math.min(MKMAX, Math.max(kFit(W, b), v.k));
    const hw = W / 2 / (v.k * MCS), hh = H / 2 / v.k, fit = (c, lo, hi, h) => hi - lo <= 2 * h ? (lo + hi) / 2 : Math.min(hi - h, Math.max(lo + h, c));
    v.lon = fit(v.lon, b[0], b[2], hw); v.lat = fit(v.lat, b[1], b[3], hh);
  }
  function mXf(cv) {
    const v = st.map.view, dpr = devicePixelRatio || 1, sx = v.k * MCS * dpr, sy = v.k * dpr;
    return { dpr, sx, sy, ex: cv.width / 2 - v.lon * sx, ey: cv.height / 2 + v.lat * sy };
  }
  const mRates = () => [0, 1, 2, 3, 4].map(i => getComputedStyle(document.documentElement).getPropertyValue('--r' + i).trim() || '#999');
  function mSpotAt(s, f) { const d = st.data && st.data[s.id]; return d ? d.hours.find(h => h.t === mp.times[f]) || null : null; }
  // Draw only the part of a layer's heat image that's on screen (a full-size draw at beach zoom would be enormous).
  function drawHeat(cx, cv, X, L, k) {
    const img = heatCanvas(L, k), g = L.g, s = g.step, x0 = g.lon0 - s / 2, yTop = g.lat0 + (g.rows - 1) * s + s / 2;
    const vl = -X.ex / X.sx, vr = (cv.width - X.ex) / X.sx, vt = X.ey / X.sy, vb = (X.ey - cv.height) / X.sy;
    let c0 = Math.floor((vl - x0) / s) - 1, c1 = Math.ceil((vr - x0) / s) + 1, r0 = Math.floor((yTop - vt) / s) - 1, r1 = Math.ceil((yTop - vb) / s) + 1;
    c0 = Math.max(0, c0); r0 = Math.max(0, r0); c1 = Math.min(g.cols, c1); r1 = Math.min(g.rows, r1); if (c1 <= c0 || r1 <= r0) return;
    const dx = (x0 + c0 * s) * X.sx + X.ex, dy = -(yTop - r0 * s) * X.sy + X.ey;
    cx.drawImage(img, c0, r0, c1 - c0, r1 - r0, dx, dy, (c1 - c0) * s * X.sx, (r1 - r0) * s * X.sy);
  }
  function arrows(cx, cv, X, L, k, skipBox) {
    const g = L.g, s = g.step, stride = Math.max(1, Math.ceil(34 / (s * st.map.view.k))), dpr = X.dpr;
    L.m.pts.forEach(([r, c], p) => {
      if (r % stride || c % stride) return; const lon = g.lon0 + c * s, lat = g.lat0 + r * s;
      if (skipBox && lon >= skipBox[0] && lon <= skipBox[2] && lat >= skipBox[1] && lat <= skipBox[3]) return;
      const x = lon * X.sx + X.ex, y = -lat * X.sy + X.ey; if (x < -10 || y < -10 || x > cv.width + 10 || y > cv.height + 10) return;
      const v = mVal(L, k, p); if (!v || v.dir == null) return;
      const a = (v.dir + 180) * Math.PI / 180, len = (5.5 + Math.min(4, (v.per || 10) / 4)) * dpr, dx = Math.sin(a) * len, dy = -Math.cos(a) * len;
      cx.beginPath(); cx.moveTo(x - dx, y - dy); cx.lineTo(x + dx * .55, y + dy * .55); cx.stroke();
      const hx = x + dx, hy = y + dy, w = 3.2 * dpr, nx = -dy / len * w, ny = dx / len * w;
      cx.beginPath(); cx.moveTo(hx, hy); cx.lineTo(hx - dx * .5 + nx, hy - dy * .5 + ny); cx.lineTo(hx - dx * .5 - nx, hy - dy * .5 - ny); cx.closePath(); cx.fill();
    });
  }
  let mRaf = 0;
  const mapDraw = () => { if (!mRaf) mRaf = requestAnimationFrame(() => { mRaf = 0; mapPaint(); }); };
  function mapPaint() {
    const cv = $('#mapc'); if (!cv || !mp.R) return;
    const W = cv.clientWidth, H = cv.clientHeight, dpr = devicePixelRatio || 1;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    if (!st.map.view) st.map.view = { lon: -85.3, lat: 9.3, k: W / 8 };
    mClamp(W, H);
    const v = st.map.view, cx = cv.getContext('2d'), X = mXf(cv), R = mp.R, f = st.map.frame, time = mp.times[f], rb = R.box, s = R.g.step;
    if (v.k < kFit(W, rb) * 1.15) basinLoad(); // zoomed out past Central America: bring in the whole Pacific
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#161c28'; cx.fillRect(0, 0, cv.width, cv.height); // same as BG below
    cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
    const B = mp.B, bk = B ? lFrame(B, time) : -1;
    if (B && bk >= 0) drawHeat(cx, cv, X, B, bk);
    cx.setTransform(X.sx, 0, 0, X.sy, X.ex, X.ey);
    const lw = px => px * dpr / X.sy, BG = '#161c28';
    cx.fillStyle = BG; cx.fill(ATL);
    if (mp.bLandP) { // Pacific rim, outside the detailed Central America box
      cx.save(); cx.beginPath(); cx.rect(-400, -100, 400, 200); cx.rect(rb[0] - s / 2, -(rb[3] + s / 2), rb[2] - rb[0] + s, rb[3] - rb[1] + s); cx.clip('evenodd');
      cx.fillStyle = '#2b303b'; cx.fill(mp.bLandP, 'evenodd'); cx.strokeStyle = 'rgba(205,214,230,.6)'; cx.lineWidth = lw(1); cx.stroke(mp.bLandP); cx.restore();
    }
    cx.setTransform(1, 0, 0, 1, 0, 0); drawHeat(cx, cv, X, R, f);
    cx.setTransform(X.sx, 0, 0, X.sy, X.ex, X.ey);
    cx.save(); cx.beginPath(); cx.rect(rb[0] - s / 2, -(rb[3] + s / 2), rb[2] - rb[0] + s, rb[3] - rb[1] + s); cx.clip();
    cx.fillStyle = BG; cx.fill(ATL);
    cx.fillStyle = '#2b303b'; cx.fill(mp.landP, 'evenodd');
    cx.lineJoin = 'round'; cx.strokeStyle = 'rgba(205,214,230,.75)'; cx.lineWidth = lw(1.1); cx.stroke(mp.landP);
    cx.strokeStyle = 'rgba(205,214,230,.35)'; cx.lineWidth = lw(0.9); cx.setLineDash([lw(4), lw(3)]); cx.stroke(mp.bordP); cx.setLineDash([]); cx.restore();
    cx.setTransform(1, 0, 0, 1, 0, 0);
    // swell arrows (where it's heading), about 34 px apart
    cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.fillStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 1.2 * dpr;
    if (B && bk >= 0) arrows(cx, cv, X, B, bk, rb);
    arrows(cx, cv, X, R, f);
    const P = (lon, lat) => [lon * X.sx + X.ex, -lat * X.sy + X.ey], inV = ([x, y], m) => x > -m && y > -m && x < cv.width + m && y < cv.height + m;
    const sel = st.map.sel;
    if (sel && sel.type === 'pt') { const q = P(sel.lon, sel.lat); cx.strokeStyle = '#fff'; cx.lineWidth = 2 * dpr; cx.beginPath(); cx.arc(q[0], q[1], 9 * dpr, 0, 7); cx.stroke(); }
    const RC = mRates();
    if (v.k < 18) { // whole-ocean view: one marker for the Costa Rica breaks
      const q = P(-84.62, 9.6); cx.beginPath(); cx.arc(q[0], q[1], 5 * dpr, 0, 7); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 2 * dpr; cx.strokeStyle = 'rgba(8,20,48,.85)'; cx.stroke();
      cx.font = `600 ${12 * dpr}px system-ui, sans-serif`; cx.textBaseline = 'middle'; cx.lineWidth = 3 * dpr; cx.strokeText('Costa Rica', q[0] + 9 * dpr, q[1]); cx.fillStyle = '#fff'; cx.fillText('Costa Rica', q[0] + 9 * dpr, q[1]);
      return;
    }
    // break pins, coloured by their rating at this time; names once zoomed in (no overlaps)
    cx.font = `600 ${12 * dpr}px system-ui, sans-serif`; cx.textBaseline = 'middle';
    const lab = [];
    for (const sp of [...SPOTS].sort((a, b) => (sel && sel.id === a.id) - (sel && sel.id === b.id))) {
      const q = P(sp.lon, sp.lat); if (!inV(q, 40)) continue;
      const h = mSpotAt(sp, f), on = sel && sel.type === 'spot' && sel.id === sp.id, fav = st.favs.includes(sp.id), rad = (on ? 8.5 : fav ? 7 : 5.5) * dpr;
      cx.beginPath(); cx.arc(q[0], q[1], rad, 0, 7); cx.fillStyle = h ? RC[h.r] : 'rgba(255,255,255,.25)'; cx.fill();
      cx.lineWidth = (on ? 3 : 2) * dpr; cx.strokeStyle = '#fff'; cx.stroke();
      if (on || v.k > 150 || (fav && v.k > 55)) lab.push({ sp, q, rad, pri: on ? 0 : fav ? 1 : 2 });
    }
    const placed = [];
    for (const { sp, q, rad } of lab.sort((a, b) => a.pri - b.pri)) {
      const tx = q[0] + rad + 4 * dpr, w = cx.measureText(sp.n).width, r = [tx - 2 * dpr, q[1] - 8 * dpr, tx + w + 2 * dpr, q[1] + 8 * dpr];
      if (placed.some(p => r[0] < p[2] && r[2] > p[0] && r[1] < p[3] && r[3] > p[1])) continue; placed.push(r);
      cx.lineWidth = 3 * dpr; cx.strokeStyle = 'rgba(8,20,48,.85)'; cx.strokeText(sp.n, tx, q[1]); cx.fillStyle = '#fff'; cx.fillText(sp.n, tx, q[1]);
    }
  }
  function mapTap(x, y) {
    const cv = $('#mapc'), X = mXf(cv), dpr = X.dpr, px = x * dpr, py = y * dpr; let best = null, bd = (18 * dpr) ** 2;
    if (st.map.view.k >= 18) for (const sp of SPOTS) { const dx = sp.lon * X.sx + X.ex - px, dy = -sp.lat * X.sy + X.ey - py, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = sp; } }
    if (best) st.map.sel = { type: 'spot', id: best.id };
    else {
      const lon = (px - X.ex) / X.sx, lat = -(py - X.ey) / X.sy; st.map.sel = null;
      for (const L of [mp.R, mp.B]) { if (!L) continue; const g = L.g, r = Math.round((lat - g.lat0) / g.step), c = Math.round((lon - g.lon0) / g.step);
        const p = r >= 0 && c >= 0 && r < g.rows && c < g.cols ? L.sea[r * g.cols + c] : -1;
        if (p >= 0) { st.map.sel = { type: 'pt', L: L === mp.R ? 'R' : 'B', p, lon: g.lon0 + c * g.step, lat: g.lat0 + r * g.step }; break; } }
    }
    const i = $('#mapinfo'); if (i) i.innerHTML = mapInfo(); mapDraw();
  }
  function mapInfo() {
    const L = t(), M = L.map, sel = st.map.sel, f = st.map.frame;
    if (sel && sel.type === 'spot') {
      const sp = SPOTS.find(s => s.id === sel.id), h = mSpotAt(sp, f);
      return `<div class="mi"><div><b>${esc(sp.n)}</b><div class="note">${h ? `${ht(h.s.lo, h.s.hi)} ${hu()} · ${esc(L.ws[h.ws] || '')}` : esc(M.nr)}</div></div>${h ? chip(h.r) : ''}</div><a class="btn" href="#spot-${sp.id}">${esc(M.open)} ›</a>`;
    }
    if (sel && sel.type === 'pt') {
      const Ly = sel.L === 'B' ? mp.B : mp.R, k = Ly ? lFrame(Ly, mp.times[f]) : -1, v = k >= 0 ? mVal(Ly, k, sel.p) : null, lon = sel.lon < -180 ? sel.lon + 360 : sel.lon;
      const ew = lon >= 0 ? 'E' : st.lang === 'es' ? 'O' : 'W';
      return v ? `<div class="mi"><div><b>${esc(M.swell)}</b><div class="note">${Math.abs(sel.lat).toFixed(1)}°${sel.lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(1)}°${ew}</div></div>
        <div class="num mv">${mHt(v.h)} ${hu()}${v.per ? ` · ${v.per} s` : ''}${v.dir != null ? ` · ${arrow(v.dir)} ${compass(v.dir)}` : ''}</div></div>` : `<p class="note">${esc(M.tap)}</p>`;
    }
    return `<p class="note">${esc(M.tap)}</p>`;
  }
  function mWhen(f) {
    const L = t(), x = mp.times[f], d = x.slice(0, 10), now = local(); let cur = 0; mp.times.forEach((y, k) => { if (y <= now) cur = k; });
    return `${esc(dayName(d, true))} ${+d.slice(8)} · ${esc(t12(+x.slice(11, 13) * 60, true))}${f === cur ? ` <span class="mnow">${esc(L.map.now)}</span>` : ''}`;
  }
  function vMap() {
    const L = t(), M = L.map;
    if (!mp.R) return `<h2 class="sec">${esc(M.title)}</h2><div class="card"><p class="note">${esc(mp.err ? M.noData : L.loading)}</p></div>`;
    const days = [...new Set(mp.times.map(x => x.slice(0, 10)))], u = new Date(mp.R.m.updated.replace('Z', ':00Z'));
    const upd = isNaN(u) ? '' : `${new Intl.DateTimeFormat(st.lang, { timeZone: 'America/Costa_Rica', weekday: 'short' }).format(u)} ${t12(+new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Costa_Rica', hour: '2-digit', hourCycle: 'h23' }).format(u) * 60 + u.getUTCMinutes())}`;
    const per = st.map.layer === 'p', ticks = per ? [6, 9, 12, 15, 18, 20] : st.units === 'm' ? [0, 1, 2, 3, 4] : [0, 3, 6, 9, 12, 15];
    const tpos = v => Math.min(100, (per ? (v - 6) / 14 * 15 : st.units === 'm' ? v * FT : v) / 15 * 100).toFixed(1);
    const grad = MPAL.map(([v, c]) => `rgb(${c.join(',')}) ${(v / 15 * 100).toFixed(0)}%`).join(',');
    return `<h2 class="sec">${esc(M.title)}</h2>
      <div class="mapwrap"><canvas id="mapc" role="img" aria-label="${esc(M.title)}"></canvas>
        <div class="mlay" role="group" aria-label="${esc(M.show)}"><button id="mlay-h" aria-pressed="${!per}">${esc(M.size)}</button><button id="mlay-p" aria-pressed="${per}">${esc(M.period)}</button></div>
        <div class="mzoom"><button id="mzin" aria-label="${esc(M.zin)}">+</button><button id="mzout" aria-label="${esc(M.zout)}">−</button></div>
        <div class="mleg"><div class="mbar" style="background:linear-gradient(90deg,${grad})"></div><div class="mtk">${ticks.map(v => `<span style="left:${tpos(v)}%">${v}${v === ticks[ticks.length - 1] ? '+' : ''}</span>`).join('')}</div><div class="mu">${per ? `${esc(M.period)} · s` : `${esc(M.swell)} · ${hu()}`}</div></div></div>
      <div class="mctl"><button id="mplay" class="btn" aria-label="${esc(st.map.play ? M.pause : M.play)}">${st.map.play ? '❚❚' : '▶'}</button>
        <div class="mslide"><div class="mwhen" id="mwhen">${mWhen(st.map.frame)}</div>
          <input type="range" id="mtime" min="0" max="${mp.times.length - 1}" step="1" value="${st.map.frame}" aria-label="${esc(M.time)}">
          <div class="mdays">${days.map(d => `<span>${esc(dayName(d))}</span>`).join('')}</div></div></div>
      <div class="card minfo" id="mapinfo">${mapInfo()}</div>
      <p class="note">${esc(per ? M.noteP : M.note)}${upd ? ` ${esc(M.upd)} ${esc(upd)}.` : ''} ${esc(M.osm)}</p>`;
  }
  function mapFrame(f) {
    st.map.frame = Math.max(0, Math.min(mp.times.length - 1, f));
    const w = $('#mwhen'), r = $('#mtime'), i = $('#mapinfo');
    if (w) w.innerHTML = mWhen(st.map.frame); if (r && +r.value !== st.map.frame) r.value = st.map.frame; if (i) i.innerHTML = mapInfo(); mapDraw();
  }
  let mTimer = 0;
  function mapPlay(on) {
    st.map.play = on; clearInterval(mTimer); mTimer = 0;
    if (on) mTimer = setInterval(() => { if (!$('#mapc')) return mapPlay(false); mapFrame((st.map.frame + 1) % mp.times.length); }, 650);
    const b = $('#mplay'); if (b) { b.textContent = on ? '❚❚' : '▶'; b.setAttribute('aria-label', on ? t().map.pause : t().map.play); }
  }
  function mapZoom(fac, x, y) {
    const cv = $('#mapc'); if (!cv || !st.map.view) return; const v = st.map.view, W = cv.clientWidth, H = cv.clientHeight;
    if (x == null) { x = W / 2; y = H / 2; }
    const wx = v.lon + (x - W / 2) / (v.k * MCS), wy = v.lat - (y - H / 2) / v.k;
    v.k *= fac; mClamp(W, H); v.lon = wx - (x - W / 2) / (v.k * MCS); v.lat = wy + (y - H / 2) / v.k; mClamp(W, H); mapDraw();
  }
  function mapBind() {
    const cv = $('#mapc'); if (!cv) return;
    const P = new Map(); let moved = 0;
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); if (P.size === 1) moved = 0; });
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId) || !st.map.view) return;
      const v = st.map.view;
      if (P.size === 1) { const [x0, y0] = P.get(e.pointerId), dx = e.offsetX - x0, dy = e.offsetY - y0; moved += Math.abs(dx) + Math.abs(dy);
        v.lon -= dx / (v.k * MCS); v.lat += dy / v.k; mClamp(cv.clientWidth, cv.clientHeight); mapDraw(); }
      else if (P.size === 2) { const [a, b] = [...P.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
        P.set(e.pointerId, [e.offsetX, e.offsetY]); const [c, d] = [...P.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
        moved += 99; if (d0 > 0) mapZoom(d1 / d0, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2); return; }
      P.set(e.pointerId, [e.offsetX, e.offsetY]);
    });
    const up = e => { const tap = e.type === 'pointerup' && P.size === 1 && moved < 8; P.delete(e.pointerId); if (tap) mapTap(e.offsetX, e.offsetY); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); mapZoom(Math.exp(-e.deltaY / 400), e.offsetX, e.offsetY); }, { passive: false });
    cv.addEventListener('dblclick', e => mapZoom(2, e.offsetX, e.offsetY));
  }
  function mapAfter() {
    if (!mp.R) { if (!mp.busy && Date.now() - (mp.tried || 0) > 60e3) { mp.tried = Date.now(); mapLoad(false).then(() => { if (location.hash === '#map') render(); }); } return; }
    mapBind(); mapPaint();
    if (Date.now() - mp.at > 30 * 60e3 && !mp.busy && Date.now() - (mp.tried || 0) > 60e3) { mp.tried = Date.now(); mapLoad(true).then(() => { if (location.hash === '#map') render(); }); }
  }
  window.addEventListener('resize', () => { if ($('#mapc')) mapDraw(); });

  function render() {
    const L = t();
    document.documentElement.lang = st.lang;
    document.querySelectorAll('[data-t]').forEach(e => { if (L[e.dataset.t] != null) e.textContent = L[e.dataset.t]; });
    document.title = `${L.app} · ${L.sub}`;
    $('#l-en').setAttribute('aria-pressed', st.lang === 'en'); $('#l-es').setAttribute('aria-pressed', st.lang === 'es');
    $('#u-ft').setAttribute('aria-pressed', st.units === 'ft'); $('#u-m').setAttribute('aria-pressed', st.units === 'm');
    const demo = $('#demo'); demo.style.display = st.demo ? 'block' : 'none'; demo.textContent = L.demo;
    const route = (location.hash || '#spots').slice(1);
    const tab = route.startsWith('spot') ? 'spots' : route;
    if (route !== 'map' && st.map.play) mapPlay(false);
    ['spots', 'map', 'quiver', 'news'].forEach(k => { const a = $('#t-' + k); if (k === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (route === 'map') { $('#view').innerHTML = vMap(); mapAfter(); }
    else if (route === 'quiver') $('#view').innerHTML = vQuiver();
    else if (route === 'news') $('#view').innerHTML = vNews();
    else if (!st.data) return;
    else $('#view').innerHTML = route.startsWith('spot-') ? vSpot(route.slice(5)) : vSpots();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'shcopy') { const u = TH.share, done = () => { st.copied = true; b.textContent = t().shCopied; setTimeout(() => { st.copied = false; const x = $('#shcopy'); if (x) x.textContent = t().shCopy; }, 2500); };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(u).then(done, () => { const i = $('#shurl'); i.focus(); i.select(); });
      else { const i = $('#shurl'); i.focus(); i.select(); try { document.execCommand('copy'); done(); } catch (_) {} } return; }
    if (b.id === 'shsend') { navigator.share({ title: document.title, url: TH.share }).catch(() => {}); return; }
    if (b.id === 'mplay') { mapPlay(!st.map.play); return; }
    if (b.id === 'mlay-h' || b.id === 'mlay-p') { st.map.layer = b.id.slice(-1); store.set('mlayer', st.map.layer); render(); return; }
    if (b.id === 'mzin' || b.id === 'mzout') { mapZoom(b.id === 'mzin' ? 1.6 : 1 / 1.6); return; }
    if (b.id === 'l-en' || b.id === 'l-es') { st.lang = b.id.slice(2); store.set('lang', st.lang); render(); }
    else if (b.id === 'u-ft' || b.id === 'u-m') { st.units = b.id.slice(2); store.set('units', st.units); render(); }
    else if (b.id === 'star') { const id = location.hash.slice(6); st.favs = st.favs.includes(id) ? st.favs.filter(x => x !== id) : [...st.favs, id]; store.set('favs', st.favs); render(); }
    else if (b.dataset.i != null && b.closest('#lvl')) { st.level = +b.dataset.i; store.set('level', st.level); render(); }
    else if (b.dataset.del != null) { st.quiver.splice(+b.dataset.del, 1); store.set('quiver', st.quiver); render(); }
    else if (b.dataset.day != null && b.closest('#daysbox')) { st.dopen = st.dopen === b.dataset.day ? null : b.dataset.day; const id = location.hash.slice(6), sp = SPOTS.find(x => x.id === id); if (sp && st.data[id]) $('#daysbox').innerHTML = daysBlock(sp, st.data[id]); }
    else if (b.dataset.tday != null) { st.tday = +b.dataset.tday; const id = location.hash.slice(6), sp = SPOTS.find(s => s.id === id); if (sp && st.data[id]) $('#tidebox').innerHTML = tideBlock(sp, st.data[id]); }
    else if (b.id === 'inst' && installEvt) { installEvt.prompt(); installEvt = null; render(); }
    else if (b.id === 'prm' && TH.admin) { if (!st.rmArm) { st.rmArm = true; render(); } else publish({}, t().adm.removed); }
    else if (b.id === 'chkey' && TH.admin) { store.set('adminKey', ''); st.msg = null; render(); }
  });
  document.addEventListener('submit', e => {
    if (TH.admin && e.target.id === 'keyf') { e.preventDefault(); const k = $('#akey').value.trim(); if (!/^github_pat_[A-Za-z0-9_]{20,}$/.test(k)) { st.msg = ['bad', t().adm.keyType]; render(); return; } store.set('adminKey', k); st.msg = ['ok', t().adm.keySaved]; render(); return; }
    if (TH.admin && e.target.id === 'promof') {
      e.preventDefault(); if (st.busy) return;
      const v = id => $('#' + id).value.trim();
      const obj = { updated: new Date().toISOString(), en: { title: v('pTe').slice(0, 80), body: v('pBe').slice(0, 400) }, es: { title: v('pTs').slice(0, 80), body: v('pBs').slice(0, 400) } };
      if (!okPromo(obj)) { st.msg = ['bad', t().adm.need]; render(); return; }
      publish(obj, t().adm.posted); return;
    }
    if (e.target.id !== 'addf') return; e.preventDefault();
    const type = $('#btype').value, len = String($('#blen').value || '').trim().slice(0, 12);
    if (BOARDS.includes(type)) { st.quiver.push({ type, len }); store.set('quiver', st.quiver); render(); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'btype') $('#blen').innerHTML = lenOpts(e.target.value); });
  // Remember which region dropdowns are open, so a refresh or language switch doesn't fold them back up.
  document.addEventListener('toggle', e => { const r = e.target.dataset?.reg; if (r == null) return;
    st.ropen = st.ropen.filter(x => x !== r).concat(e.target.open ? [r] : []); store.set('ropen', st.ropen); }, true);
  document.addEventListener('input', e => {
    if (e.target.id === 'mtime') { if (st.map.play) mapPlay(false); mapFrame(+e.target.value); return; }
    if (TH.admin && e.target.closest('#promof')) { st.draft = st.draft || {}; st.draft[e.target.id] = e.target.value; } });
  window.addEventListener('hashchange', () => { st.tday = 0; st.dopen = null; render(); window.scrollTo(0, 0); });
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st.stamp && Date.now() - st.stamp > 45 * 60e3) load(true); });
  try { if (!TH.preview && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}

  // Full screen: the manifest asks for it, but an installed copy can keep an older setting for a while. So when the app
  // is running installed but not yet full screen, the first tap hides the phone's top and bottom bars.
  (() => {
    const mm = q => window.matchMedia && matchMedia(q).matches;
    if (TH.preview || mm('(display-mode: fullscreen)') || !mm('(display-mode: standalone)') || !document.documentElement.requestFullscreen) return;
    const go = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); };
    document.addEventListener('pointerup', go, { once: true });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') document.addEventListener('pointerup', go, { once: true }); });
  })();
  render(); load(false); loadPromo();
  // Live clock beside "Now". When the hour turns over, redraw so the cards show the new hour's conditions
  // (skipped while someone is typing in a form, so nothing they're writing is lost).
  let hourShown = local();
  const tick = () => {
    const c = clock(); document.querySelectorAll('[data-clock]').forEach(e => { if (e.textContent !== c) e.textContent = c; });
    const hr = local(); if (hr !== hourShown) { hourShown = hr; const a = document.activeElement; if (!(a && a.matches('input,textarea,select'))) render(); }
  };
  setInterval(tick, 15e3);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tick(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !TH.admin) loadPromo(); });
}
