(() => {
  'use strict';
  const clubs = [
    ['Bolzano','Wolves','BOL','#2085FF', ['Lukas Haller','Pietro Neri','Milan Kovač','Dario Riva','Alex Kofler'], [1,4,8,10,17]],
    ['Milano','Falcons','MIL','#FF364C', ['Diego Sala','Leo Moretti','Ivo Dragić','Nico Valli','Theo Conti'], [12,3,7,9,21]],
    ['Torino','Bulls','TOR','#FFCB28', ['Paolo Fanti','Liam Miles','Elia Ferri','Renato Orsi','Victor Araujo'], [1,5,14,18,22]],
    ['Roma','Legion','ROM','#FF742C', ['Mario Bruni','Luca Virzi','Achille Serra','Gael Brault','Silvio Costa'], [99,2,11,15,20]],
    ['Napoli','Sharks','NAP','#1CDEFB', ['Ciro Vitale','Danilo Rocha','Vito Russo','Enzo Serrao','Nino Caputo'], [1,6,8,10,77]],
    ['Firenze','Vipers','FIR','#A375FF', ['Otto Lang','Mauro Santi','Edo Lotti','Saul Molina','Nadir Bardi'], [16,3,23,9,42]],
    ['Genova','Kraken','GEN','#20E496', ['Dario Basso','Lapo Parodi','Raul Costa','Marc Rossi','Yuri Orlov'], [1,2,7,19,30]],
    ['Palermo','Panthers','PAL','#FF57B0', ['Carlo Greco','Pino Amato','Ken Sato','Jules Roux','Emil Marchetti'], [13,4,11,20,25]]
  ].map(([city,mascot,code,color,names,numbers],id) => ({
    id,city,mascot,code,color,name:city+' '+mascot,
    players:names.map((name,i)=>({name,number:numbers[i]}))
  }));

  // Country name, nickname, kit and national squad where no local league exists.
  const countryData = {
    EU:[
      ['ITA','Italia','Azzurri','217DFF'],
      ['ENG','Inghilterra','Tre Leoni','F3F7FF'],
      ['ESP','Spagna','Furia Roja','FF303C'],
      ['GER','Germania','Adler','F6F7FF'],
      ['FRA','Francia','Les Bleus','386AFF'],
      ['POR','Portogallo','Lusitani','FA3050','Luís Nunes|Fábio Leal|Mateus Melo|André Paz|Vítor Paiva'],
      ['NED','Paesi Bassi','Oranje','FF741B','Joris van Dijk|Daan Vos|Siem Peters|Thijn Bos|Willem Visser'],
      ['BEL','Belgio','Diavoli rossi','F4254C','Elias De Vos|Milan Dubois|Noah Maes|Arthur Claes|Hugo Petit'],
      ['SUI','Svizzera','Rossocrociati','FF3341','Nils Egli|Loris Müller|Jan Frei|Thomas Rochat|Enea Rota'],
      ['POL','Polonia','Aquile bianche','F6F8FF','Piotr Lis|Wojtek Mazur|Jan Kamiński|Antoni Kot|Mikołaj Polak'],
      ['CRO','Croazia','Vatreni','FF374A','Marko Kralj|Jakov Perić|Ivan Babić|Roko Vuk|Ante Šarić'],
      ['SWE','Svezia','Blågult','FFDB21','Viktor Lind|Erik Berg|Albin Holm|Isak Dahl|Lukas Lund']
    ],
    SA:[
      ['BRA','Brasile','Seleção','FFDD21'],
      ['ARG','Argentina','Albiceleste','6ACDFF'],
      ['COL','Colombia','Cafeteros','FECB25','Pablo Pardo|Julián Luna|Rafael Muñoz|Jaime Nieto|Gabriel Cano'],
      ['URU','Uruguay','Celeste','48BFFF','Ramiro Vera|Rómulo Ayala|Federico Paz|Martín Vidal|Joaquín Lago'],
      ['PAR','Paraguay','Albirroja','FF3655','Hugo Acuña|Raúl Valle|Ruben Páez|Camilo Leiva|Lucio Báez'],
      ['PER','Perù','Blanquirroja','F7FAFF','Mateo Peña|Andrés Condori|Juan Neira|César Quispe|Sergio Salas'],
      ['ECU','Ecuador','La Tri','FFCE12','Felipe Mora|Jaime Ponce|Kevin Loor|Pedro Chávez|Darío Cedeño'],
      ['CHI','Cile','La Roja','FF3342','Cristian Melo|Manuel Ríos|Vicente Toro|Esteban Roa|Bruno Díaz']
    ],
    NA:[
      ['USA','Stati Uniti','Stars & Stripes','EFF6FF'],
      ['MEX','Messico','El Tri','19D58F'],
      ['CAN','Canada','Aceri','F62A3C','Simon Lebel|Derek Wallace|Paul Boucher|Ethan Murray|Elliot Fraser'],
      ['CRC','Costa Rica','Ticos','FF3254','Emanuel Ruiz|José Zúñiga|Alonso Moya|Álvaro Soto|Ian Rojas'],
      ['JAM','Giamaica','Reggae Boyz','FFDD25','Malik Reid|Andre Grant|Wesley Green|Dwayne Taylor|Jamal Palmer'],
      ['PAN','Panama','Canaleros','FD3558','Oscar Pino|Ricardo Mejía|Joel Durán|Nicolás Roca|Gabriel Araúz'],
      ['HON','Honduras','Catrachos','32DAFF','Luis Fuentes|Ángel Peña|Óscar Rosales|Daniel Zelaya|Jorge Baca'],
      ['TRI','Trinidad e Tobago','Soca Warriors','FF374A','Akeem James|Marcus Ali|Kadeem Singh|Javier Cole|Anton Lewis']
    ],
    AF:[
      ['MAR','Marocco','Leoni dell’Atlante','F52C43'],
      ['EGY','Egitto','Faraoni','FF354C'],
      ['NGA','Nigeria','Super Eagles','09D884','Chidi Okeke|Tobi Ayo|Idris Musa|Emeka Kalu|Ife Obi'],
      ['GHA','Ghana','Black Stars','FFDF30','Kwame Asare|Kojo Kumi|Yaw Mensah|Kofi Tetteh|Nana Ofori'],
      ['SEN','Senegal','Leoni','21D891','Ibrahima Sow|Saliou Diop|Malick Faye|Cheikh Dieng|Moussa Ba'],
      ['CMR','Camerun','Leoni indomabili','20D791','Alex Biko|Paul Etoundi|Jean Nkoa|Joël Ekani|Jules Mbarga'],
      ['TUN','Tunisia','Aquile di Cartagine','FF3344','Omar Trabelsi|Amin Naceur|Fadi Ayari|Sami Gharbi|Rami Hassen'],
      ['ALG','Algeria','Fennecs','F9FCFF','Yanis Cherif|Lyes Amari|Nassim Hamdi|Riad Meziane|Samir Mansour']
    ],
    AS:[
      ['JPN','Giappone','Samurai','2E73FF'],
      ['KOR','Corea del Sud','Tigri','FF315A'],
      ['CHN','Cina','Dragoni','FD3846','Rui Chen|Wei Liu|Tao Fang|Ming Song|Jun Lin'],
      ['IND','India','Tigri blu','2184FF','Aman Das|Dev Mehta|Arun Patel|Rohan Suri|Kunal Bose'],
      ['KSA','Arabia Saudita','Falchi verdi','14DB8E','Ali Al Salem|Fahad Nasser|Rayan Harbi|Hadi Otaibi|Omar Fahmi'],
      ['THA','Thailandia','Elefanti','3177FF','Kiet Saetang|Somchai Wong|Anan Suriya|Niran Kham|Chai Srisuk'],
      ['VIE','Vietnam','Stelle d’oro','FF2A3D','Minh Phan|Nam Truong|Quang Huynh|Hai Bui|Bao Dao'],
      ['IDN','Indonesia','Garuda','FF3444','Ardi Putra|Bagus Jaya|Rizki Hadi|Dimas Budi|Eko Santoso']
    ],
    OC:[
      ['AUS','Australia','Canguri','FFD924'],
      ['NZL','Nuova Zelanda','Felci','F3F8FF'],
      ['FIJ','Figi','Bula Boys','81D8FF','Jone Ratu|Anasa Naidu|Viliame Tui|Pita Leka|Saki Vula'],
      ['PNG','Papua Nuova Guinea','Kumul','DD323B','Peter Kila|Joe Kora|Paul Sila|Michael Kuri|James Laki']
    ]
  };
  window.REGIONS={EU:'Europa',SA:'Sud America',NA:'Nord America',AF:'Africa',AS:'Asia',OC:'Oceania'};
  const leagues = {
    ENG: [
      ['London','Royals','LON','366EFF','crown'],
      ['Manchester','Hammers','MAN','F92869','diamond'],
      ['Liverpool','Docks','LIV','0CE0CB','anchor'],
      ['Bristol','Blaze','BRI','FF7829','flame'],
      ['Leeds','Owls','LEE','8F8BFF','bird'],
      ['Newcastle','Knights','NEW','FFC21C','legion']
    ],
    ESP: [
      ['Madrid','Toros','MAD','D9E5FB','bull'],
      ['Barcelona','Bravos','BCN','FF4072','star'],
      ['Sevilla','Soles','SEV','FF9424','sun'],
      ['Valencia','Vórtice','VAL','9C69FF','viper'],
      ['Bilbao','Leones','BIL','FFCE2F','cat'],
      ['Málaga','Marea','MLG','22DBEE','wave']
    ],
    GER: [
      ['Berlin','Adler','BER','FF3246','bird'],
      ['München','Kronen','MUC','479DFF','crown'],
      ['Hamburg','Hafen','HAM','22D9CB','anchor'],
      ['Köln','Kometen','KOE','FFAF24','star'],
      ['Dortmund','Blitz','DOR','FFDB28','flash'],
      ['Leipzig','Wölfe','LEI','C264FA','wolf']
    ],
    FRA: [
      ['Paris','Lumière','PRS','4D6BFF','sun'],
      ['Lyon','Fauves','LYO','FFAD31','cat'],
      ['Marseille','Requins','MRS','12D9FF','shark'],
      ['Nice','Éclairs','NIC','FF4172','flash'],
      ['Lille','Lames','LIL','40E7AF','diamond'],
      ['Bordeaux','Gardiens','BDX','BE66FF','legion']
    ],
    BRA: [
      ['Rio','Ondas','RIO','3DEBBA','wave'],
      ['São Paulo','Raios','SAO','F8405B','flash'],
      ['Salvador','Tubarões','SSA','288BFF','shark'],
      ['Recife','Fênix','REC','FF8632','bird'],
      ['Manaus','Serpentes','MAO','9E76FE','viper'],
      ['Brasília','Estrelas','BSB','FFDF37','star']
    ],
    ARG: [
      ['Buenos Aires','Cóndores','BAI','46CEFF','bird'],
      ['Córdoba','Reyes','COR','B96EFF','crown'],
      ['Rosario','Fuego','ROS','FF435C','flame'],
      ['Mendoza','Andes','MDZ','4CF79C','peak'],
      ['La Plata','Lobos','LPL','FFD03A','wolf'],
      ['Salta','Torres','SLT','FF8138','diamond']
    ],
    USA: [
      ['New York','Comets','NYC','427DFF','star'],
      ['Los Angeles','Surge','LAX','C971FF','wave'],
      ['Chicago','Storm','CHG','00E7BF','flash'],
      ['Miami','Tritons','MIA','FF58B0','kraken'],
      ['Seattle','Summit','SEA','36DCFA','peak'],
      ['Dallas','Flare','DAL','FF8434','flame']
    ],
    MEX: [
      ['Ciudad de México','Águilas','CDM','28D480','bird'],
      ['Guadalajara','Jaguar','GDL','FF8D18','cat'],
      ['Monterrey','Sierra','MTY','A872FF','peak'],
      ['Puebla','Rayos','PUE','39C3FF','flash'],
      ['Tijuana','Sol','TIJ','FFCE1B','sun'],
      ['Cancún','Tiburones','CUN','F31868','shark']
    ],
    MAR: [
      ['Casablanca','Atlas','CAS','35E284','peak'],
      ['Rabat','Lions','RAB','FF5834','cat'],
      ['Marrakech','Flames','MRK','FFCC32','flame'],
      ['Tanger','Corsairs','TGR','188BFF','anchor'],
      ['Fès','Diamants','FES','D56FFF','diamond'],
      ['Agadir','Étoiles','AGA','2AE9DB','star']
    ],
    EGY: [
      ['Cairo','Pharaohs','CAI','FDC53C','crown'],
      ['Alexandria','Tides','ALX','24C4FB','wave'],
      ['Giza','Sphinx','GIZ','BA7BFF','cat'],
      ['Luxor','Ra','LUX','FF6E36','sun'],
      ['Aswan','Cobras','ASW','2BD590','viper'],
      ['Suez','Titans','SUZ','F43A60','legion']
    ],
    JPN: [
      ['Tokyo','Shogun','TKY','FF355F','legion'],
      ['Osaka','Rising','OSA','FFAE2A','sun'],
      ['Kyoto','Kitsune','KYO','EF69D1','wolf'],
      ['Yokohama','Waves','YOK','2BDBFF','wave'],
      ['Sapporo','Frost','SAP','498BFF','peak'],
      ['Kobe','Tempest','KOB','16DFAB','flash']
    ],
    KOR: [
      ['Seoul','Pulse','SEL','9372FF','flash'],
      ['Busan','Breakers','BUS','3CCDFF','wave'],
      ['Incheon','Orcas','INC','14D19D','shark'],
      ['Daegu','Flare','DAE','FF4449','flame'],
      ['Daejeon','Nova','DJN','F961BF','star'],
      ['Suwon','Tigers','SUW','FFBC24','cat']
    ],
    AUS: [
      ['Sydney','Surfers','SYD','24DAFF','wave'],
      ['Melbourne','Vortex','MEL','BA55FF','kraken'],
      ['Perth','Solar','PTH','FFD334','sun'],
      ['Brisbane','Raptors','BNE','32EA9A','bird'],
      ['Adelaide','Rush','ADL','FF6647','flash'],
      ['Canberra','Guard','CBR','4B90FF','legion']
    ],
    NZL: [
      ['Auckland','Anchors','AUK','159BFF','anchor'],
      ['Wellington','Winds','WEL','FFCC43','wave'],
      ['Christchurch','Alps','CHC','E9F7FF','peak'],
      ['Hamilton','Hounds','HLT','FF5878','wolf']
    ]
  };
  const rosters = {
    ITA:["Matteo Sambri|Alessio Rinaldi|Simone Boero|Fabio Cavasin|Ivan Bosio"],
    ENG:["Alfie Bowers|Luke Wilcox|Ethan Locke|Nathan Telford|Cole Banks", "Jacob Cooper|Isaac Wren|Tom Whitby|Callum Jarvis|Harvey Platt", "Ryan Dean|Lewis Dayle|Josh Swift|Ben Harcourt|Ellis Norton", "Jake Hale|Milo Ellis|Leon Grove|Leo Beale|Liam Horne", "Jack Holt|Finn Wilkes|Dan Davies|Elliot Hart|Aaron Morrow", "Owen Griffin|Corey Ryder|Theo Bevan|Caleb Grant|Alex Ashby", "Sam Keane|Jude Fairley|Mason Potts|Jay Blake|Dylan Harris"],
    ESP:["Iván Zafra|Ander Arrieta|Jaime Moya|Miguel Bravo|Pau Roca", "Jorge Vidal|Iago Soto|Javier Marín|Adrián Escobar|Enzo Piñol", "Sergio Baeza|Álex Peña|Diego Cuevas|Víctor Reina|Óscar Puig", "Joel Ferrer|Jordi Pons|Raúl Fuentes|David Navas|Eloy Núñez", "Pablo Casas|Lucas López|Abel Crespo|Álvaro Sanz|Unai Elorza", "Luis Ferre|Mario Graña|Martín Luque|Joan Morell|Rubén Pastor", "José Prieto|Ismael León|Darío Cobo|Iker Aranda|Hugo Suárez"],
    GER:["Jonas Winter|Felix Kern|Lennart Reuter|Noah Ebert|Niklas König", "Elias Adler|Tim Specht|Finn Fink|Fynn Haas|Timo Wolff", "Leon Walter|Lars Klose|Luis Jung|Dennis Brandt|Ben Kraus", "Phil Koch|Luca Ziegler|Milo Stark|Jan Vogel|Eric Kuhn", "Fabian Engel|Moritz Hahn|Daniel Busch|Max Pohl|Nico Metz", "Robin Weber|Anton Friese|Paul Brück|Kai Schuster|Jakob Abel", "Lukas Bach|Sven Reimann|Theo Ritter|Emil Stahl|Oskar Lang"],
    FRA:["Noé Baron|Émile Marchal|Lucas Lemoine|Alex Caron|Yanis Roy", "Hugo Dumont|Victor Lacroix|Raphaël Charvet|Nils Leroux|Arthur Pierre", "Adam Girard|Paul Perrot|Aaron Clément|Gabriel Borel|Julien Faure", "Evan Robert|Mathis Fournier|Louis Meyer|Enzo Vidal|Théo Roux", "Jules Roussel|Maxime Dubois|Nolan Henry|Sacha Mallet|Karim Bailly", "Bastien Noir|Léo Fleury|Rémi Arnaud|Maël Gauthier|Éric Olivier", "Tom Lebrun|Loris Brun|Henri Leduc|Luc Chevalier|Sami Diallo"],
    BRA:["Caio Serpa|Iago Brito|Enzo Paiva|Lucas Leal|Rafael Nunes", "Fabio Moreira|João Cunha|Davi Alves|Igor Xavier|Yuri Pena", "Renan Freitas|Breno Pires|Ramon Campos|Artur Moura|Tiago Vieira", "Paulo Bessa|Raul Sales|Danilo Prado|Alex Melo|Hugo Lemos", "Pedro Neves|Luan Lima|Bruno Farias|Mateus Rosa|Alan Batista", "Diego Santos|André Barros|Otávio Dias|Marcos Carvalho|Luis Torres", "Vitor Seixas|Felipe Rocha|Carlos Machado|José Martins|Murilo Azevedo"],
    ARG:["Franco Gálvez|Luca Gil|Mateo Funes|Pablo Prado|Julián Peralta", "Nicolás Acosta|Juan Azcurra|Bruno Casco|Alan Lago|Mauro Lagos", "Rafael Soria|Marcos Rojas|Diego Arias|Simón Vázquez|Gael Córdoba", "Dante Suárez|Nahuel Romero|Iván Molina|Lionel Reyes|Daniel Ríos", "Erik Roldán|Carlos Medina|Emiliano Campos|Martín Perotti|Javier Soto", "Ciro Zárate|Tomás Luna|Manuel Torres|Rodrigo Ferreyra|Lucas Ruiz", "Ramiro Otero|José Márquez|Ángel Leiva|Hugo Valdés|Pedro Báez"],
    USA:["Jayden Brooks|Chris Selby|Jordan Wells|Levi Harper|Aiden Scott", "Jackson Bishop|Troy Reyes|Ryan Barnes|Miles Pierce|Dylan Turner", "Eli Jones|Trent Clark|Noah Green|Caleb Perry|Sam Ricken", "Tyler Hughes|Chase Reed|Will Bennett|Hunter Singh|Evan Kim", "Mason Torres|Sean Flores|Logan Campbell|Weston Ortiz|Kyle Krueger", "Zach Chen|Eric White|Ian Nash|Corey Ramirez|Carter Ford", "Luke Baker|Nick Hall|Cole Adams|Gabe Bryant|Nate Stone"],
    MEX:["Omar Aguayo|Luis Serrano|Jesús Ríos|José Leyva|Gabriel Vera", "Bruno Núñez|Alex Báez|Diego Ayala|Ángel Cruz|Juan Reyes", "Pablo Trejo|Miguel Mora|Emilio López|Carlos Estrada|Héctor Rosas", "Ismael Lara|Raúl Vega|Ulises Rubio|Iván Galán|Pedro Orozco", "Óscar Montoya|Erick Solís|Mario Torres|Enrique Cano|Felipe Ortiz", "Arturo Acosta|César Quiroz|Manuel Vela|Marcos Ibarra|Elías Durán", "David Saucedo|Jorge Muñoz|Alonso Rocha|Hugo Patiño|Javier Arreola"],
    MAR:["Yassine Baraka|Mehdi Sebti|Amine Ziani|Hamza Naji|Youssef Rami", "Driss Amrani|Zakaria Fakir|Adil Sahli|Karim Lahlou|Othman Safi", "Anas Alami|Ali Nour|Marwan Idrissi|Reda Qadiri|Soufiane Fassi", "Badr Bennani|Imran Zahraoui|Hassan Salmi|Said Berrada|Samir Kaddour", "Ilyas Hamidi|Mourad Bazi|Rayan Faraji|Jawad Rahali|Walid Tazi", "Omar Chraibi|Younes Hafidi|Hicham Alaoui|Ayoub Saidi|Rachid Abidi", "Aziz Mansouri|Bilal Benali|Malik Amani|Sami Jamali|Ismail Mekki"],
    EGY:["Youssef Fahmy|Khaled Nagy|Ali Amin|Omar Salem|Hassan Zakaria", "Fady Sami|Ahmed Badr|Adam Ezz|Mohamed Nassar|Hani Moussa", "Raouf Sabry|Tarek Hafez|Samir Farid|Kareem Sherif|Yasser Awad", "Ayman Gamal|Taha Abbas|Mina Nader|Mahmoud Rabie|Sherif Said", "Nabil Aly|Amr Tawfik|Fares Osman|Adel Fawzy|Wael Hamdy", "Hossam Kamel|Ziad Nasr|Maged Kamal|Ihab Latif|Ramy Soliman", "Mostafa Maher|Mazen Badawy|Walid Halim|Magdy Mansour|Malek Zaki"],
    JPN:["Ren Hino|Hiroki Mori|Haru Suzuki|Daiki Wada|Kenta Kato", "Yuto Kojima|Kaito Tanaka|Sora Kondo|Naoki Endo|Riku Takeda", "Kai Imai|Shota Noda|Aoi Miura|Ryo Ito|Yuma Ogawa", "Ken Fujita|Haruki Inoue|Shun Shima|Itsuki Seki|Ryota Ota", "Koji Kaneko|Minato Ueda|Kazu Iwata|Reo Nomura|Souta Sano", "Yuki Morita|Hayato Ono|Akira Saito|Ryusei Matsui|Taro Hara", "Rui Abe|Kota Ueno|Taiga Kubo|Yuji Hayashi|Haruto Ikeda"],
    KOR:["Min-jun Han|Ji-ho Baek|Seo-jun Jang|Do-yun Kwon|Si-woo Bae", "Eun-woo Yu|Ji-hun Cho|Jun-ho Ha|Tae-min Kang|Jun-seo Shin", "Hyun-woo Lee|Ha-jun Hwang|Min-ho Chae|Jae-won Kim|Tae-woo Yang", "Seung-ho Park|Jin-woo Seo|Su-ho Lim|Jun-hyeok Na|Ji-hwan Heo", "Woo-jin Jeon|Sung-ho Choi|Seong-min Ko|Dong-hyun Jeong|Jae-ho Moon", "Tae-hyun Gong|Min-gyu Hong|Jun-woo Yoon|Jin-ho Son|Ji-won Oh", "Geon-woo Ahn|Tae-jun Song|Young-ho Nam|Jae-min Ryu|Yu-jun Ma"],
    AUS:["Harvey Harris|Lachlan Keating|Archie Hickman|Ben Burns|Will Douglas", "Riley Gallagher|Jack Tobin|Josh Dale|Liam Ng|Eli Morris", "Blake Malone|Dean Barton|Callum Fraser|Flynn Wright|Jasper Smith", "Darcy Nolan|Lucas McKay|Owen Ford|James Price|Matt Chandler", "Kyle Nelson|Finn Willis|Oscar Carter|Ryan Brock|Cody Perry", "Patrick Chow|Cooper Dunn|Jake Jones|Noah Sutton|Isaac Rose", "Mitch Harper|Oliver Grady|Harry Scott|Ethan Miles|Max Rogers"],
    NZL:["Arlo Wilson|Liam Clarke|Tama Rangi|Jack Adley|Isaac White", "Wiremu Teague|Finn Pierce|Henry Ngata|Kauri Blake|Hunter Reed", "Tane Walker|Caleb Woods|Max Mikaere|Aidan Lee|Mason Gordon", "Noah Shaw|Nikau King|Riley Dewar|Luca Evans|Logan Taiaroa", "Oscar Smith|Eli Reid|James Dawson|Dylan Hale|Tai Mason"]
  };
  const ink='#060C1B', ice='#FFF';
  const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
  const mirror=paths=>paths+'<g transform="translate(100 0) scale(-1 1)">'+paths+'</g>';
  const emblems=[
    // Wolves
    () => {
      const navy='#0B285E', blue='#116CFA', cyan='#38CDFF', silver='#AACDF9';
      return p(blue,'M9 2 35 15 50 12 65 15 91 2 90 31 98 56 90 55 95 76 74 72 66 86 50 99 34 86 26 72 5 76 10 55 2 56 10 31Z')
        +p(ink,'M13 8 35 19 50 16 65 19 87 8 86 32 93 51 84 49 90 71 72 67 63 84 50 94 37 84 28 67 10 71 16 49 7 51 14 32Z')
        +p(navy,'M17 15 36 24 50 20 64 24 83 15 81 33 88 47 76 43 84 63 68 59 59 82 50 88 41 82 32 59 16 63 24 43 12 47 19 33Z')
        +p(blue,'M50 20 33 25 25 36 37 46 50 43 63 46 75 36 67 25Z')
        +p(silver,'M50 22 35 27 41 29 50 38 59 29 65 27Z')
        +p(ice,'M50 22 35 27 45 27 50 32 55 27 65 27Z')
        +mirror(
          p(cyan,'M15 12 33 22 26 32 24 24 18 19 19 34 13 44 17 31Z')
          +p(ice,'M15 12 33 22 29 24 18 17 17 30Z')
          +p(ink,'M20 20 27 24 22 31Z')
          +p(blue,'M36 29 25 33 15 46 25 43 14 66 30 61 39 74 35 52 46 53 43 43Z')
          +p(silver,'M26 39 19 47 29 45 17 62 30 57 34 61 35 53 44 54 41 45Z')
          +p(ice,'M26 39 21 45 29 43 20 57 32 51 37 51 37 44Z')
          +p(ink,'M21 33 35 36 43 42 46 57 38 50 31 48Z')
          +p(cyan,'M28 39 40 43 41 48 34 46Z')
          +p(ice,'M29 39 40 43 39 45 35 44Z')
          +p(ice,'M25 29 35 30 44 38 33 34Z')
        )
        +p(ink,'M33 59 43 47 50 51 57 47 67 59 61 80 50 90 39 80Z')
        +p(silver,'M41 78 50 81 59 78 50 87Z')
        +p(blue,'M44 76 47 72 53 72 56 76 50 78Z')
        +p(ice,'M34 59 43 62 40 74Z M66 59 57 62 60 74Z')
        +p(silver,'M42 54 50 36 58 54 65 57 61 65 54 65 50 63 46 65 39 65 35 57Z')
        +p(ice,'M41 54 50 43 59 54 64 56 59 61 50 59 41 61 36 56Z')
        +p(ink,'M41 55 45 52 55 52 59 55 54 60 50 62 46 60Z')
        +p(blue,'M45 54 55 54 50 56Z');
    },
    // Falcons
    () => {
      const red='#F61B38', ruby='#AA0828', coral='#FF5E5B', pink='#FFB8AF';
      return p(red,'M2 66Q2 49 17 37L15 30 39 17 96 5 82 23 99 21 83 43 94 42 73 66 80 67 50 96 26 87 34 74 15 65 6 76Z')
        +p(ink,'M6 67Q5 51 21 39L20 32 40 21 87 11 73 29 91 26 74 48 84 47 65 68 72 69 49 91 32 85 40 71 15 60Z')
        +p(ruby,'M29 34 41 25 81 16 67 32 86 29 65 52 76 51 57 71 63 71 48 87 39 84 44 70 23 56Z')
        +p(red,'M23 33 42 24 81 16 64 34 86 29 58 57 76 51 49 77 48 65 27 54Z')
        +p(coral,'M23 33 42 24 81 16 68 29 76 20 40 30Z M60 38 86 29 64 44 71 36Z M54 60 76 51 57 65 63 58Z')
        +p(ice,'M23 33 42 24 81 16 69 21 42 29 28 35Z')
        +p(ink,'M17 42 36 37 75 25 51 44 65 40 49 56 62 52 43 75 19 59 11 60Z')
        +p(ruby,'M24 39 47 36 38 48 30 48Z')
        +p(red,'M21 32 48 29 65 25 41 35 23 39Z')
        +p(ice,'M25 40 43 36 35 44 29 44Z')
        +p(red,'M29 40 35 38 33 42Z')
        +p(pink,'M19 48 30 47 39 48 57 41 45 54 53 53 40 67 23 60 13 56Z')
        +p(ice,'M17 50 28 46 35 48 52 43 42 52 49 52 36 58 15 56Z')
        +p(ink,'M15 43 22 39 32 51 43 51 33 59 17 56 8 62Z')
        +p(ice,'M8 62Q9 51 21 42L30 52Q16 49 8 62Z')
        +p(pink,'M8 62Q16 50 30 52L23 55Q13 55 8 62Z')
        +p(ink,'M15 50 21 46 21 49Z')
        +p(red,'M15 59 34 60 41 56 36 66Z')
        +p(ice,'M40 79 56 66 51 75 58 73 47 83Z');
    },
    // Bulls
    () => {
      const gold='#FFC322', amber='#CE6908';
      return p(gold,'M1 8 13 25 28 29 35 22 50 19 65 22 72 29 87 25 99 8 97 36 88 48 82 50 92 61 76 64 71 82 50 97 29 82 24 64 8 61 18 50 12 48 3 36Z')
       +p(ink,'M5 19 11 28 29 33 37 25 50 23 63 25 71 33 89 28 95 19 93 35 86 45 75 49 85 59 73 61 68 80 50 92 32 80 27 61 15 59 25 49 14 45 7 35Z')
       +p(amber,'M50 26 36 31 27 41 35 63 41 79 50 84 59 79 65 63 73 41 64 31Z')
       +p(gold,'M50 26 37 30 29 41 39 47 50 65 61 47 71 41 63 30Z')
       +p(ice,'M35 35 50 29 65 35 50 33Z')
       +mirror(p(gold,'M7 25 15 32 33 36 29 47 17 43 10 36Z')
       +p(ice,'M7 25 15 32 31 35 27 40 15 37Z')
       +p(amber,'M31 49 21 57 30 56 34 62 38 49Z')
       +p(ink,'M27 39 45 48 47 63 36 56Z')
       +p(ice,'M33 46 43 50 43 54 38 53Z'))
       +p(ink,'M34 62 42 59 58 59 66 62 63 76 50 81 37 76Z')
       +p(gold,'M36 65 42 61 58 61 64 65 61 73 50 76 39 73Z')
       +p(ink,'M40 65 46 66 47 72 41 69Z M60 65 54 66 53 72 59 69Z')
       +p(ice,'M42 73Q50 85 58 73 59 86 50 86 41 86 42 73Z');
    },
    // Legion
    () => {
      const orange='#FC6714', gold='#FFB447', dark='#AF3211';
      return p(orange,'M2 58 7 33 19 16 40 5 65 6 81 15 96 35 88 41 92 57 82 75 83 85 62 97 37 80 31 94 9 68 9 52Z')
       +p(ink,'M6 52 10 34 21 19 41 8 64 9 79 18 91 34 84 40 88 57 78 74 80 83 62 93 35 75 30 87 13 66 13 46Z')
       +p(dark,'M10 45 13 35 24 21 43 11 62 12 77 20 87 33 76 40 55 27 30 35 25 66 14 65 16 39Z')
       +p(orange,'M10 45 13 35 24 21 43 11 62 12 77 20 87 33 80 35 69 25 72 31 51 23 38 26 45 21 28 29 20 40 23 30Z')
       +p(ice,'M15 35 25 21 43 11 62 12 77 20 84 30 63 16 43 15 26 24Z')
       +p(ink,'M22 51Q29 19 61 25L81 35 76 52 45 71 28 80Z')
       +p(orange,'M26 59Q29 29 55 28 76 29 82 49L71 67 67 56 73 44 59 46 49 42 43 54 43 70 61 89 36 74 38 51 28 68Z')
       +p(gold,'M28 53Q38 22 67 32L78 42 68 38 52 40 38 43Z')
       +p(ice,'M30 46Q43 20 68 32L51 32 40 37Z')
       +p(gold,'M49 44 65 49 70 70 65 67 63 59 53 57 55 65 62 68 62 85 47 68Z')
       +p(ice,'M49 44 65 49 69 67 64 53 50 49Z M48 59 59 70 61 81 47 68Z')
       +p(ink,'M48 51 62 55 63 60 54 58Z')
       +p(orange,'M73 72 83 56 78 72 77 81 66 88 67 73Z');
    },
    // Sharks
    () => {
      const cyan='#18DFFF', blue='#0078BE', pale='#9AF2FF';
      return p(cyan,'M2 57 16 42 32 33 31 16 23 3 48 10 69 28 83 32 95 27 94 48 99 68 86 66 70 84 52 96 24 96 10 86 30 81 39 70 25 65 15 74Z')
       +p(ink,'M6 57 18 45 36 35 35 15 31 9 46 13 67 31 83 36 91 33 90 49 95 64 84 62 68 81 50 92 25 92 19 88 34 84 43 68 24 61 15 69Z')
       +p(blue,'M39 37 39 17 36 13 46 17 64 33 80 38 88 36 85 48 91 59 82 56 65 80 45 89 32 89 47 74Z')
       +p(cyan,'M39 37 39 17 36 13 46 17 60 31 47 24 45 35Z')
       +p(ice,'M37 14 46 17 56 27 44 19 41 28Z')
       +p(cyan,'M10 56 21 45 41 34 57 31 73 38 64 39 80 45 62 53 73 60 78 71 60 64 48 81 33 88 49 71 40 56 15 65Z')
       +p(ice,'M10 56 21 45 41 34 57 31 67 36 44 37 26 45 19 52Z')
       +p(pale,'M10 56 34 48 50 51 58 47 49 56 54 68 48 81 33 88 46 74 42 58 26 60 15 65Z')
       +p(ink,'M15 61 29 55 43 56 48 64 48 74 36 85 28 79 27 67Z')
       +p(ice,'M16 62 29 57 41 58 46 65 38 62 37 67 32 61 28 66 25 62 17 66Z M31 83 40 77 40 71 44 74 46 70 47 76 41 83Z')
       +p(ink,'M22 48 43 43 36 51 29 51Z M52 42 61 38 52 47Z M59 44 67 42 59 49Z M71 48 66 51 66 48Z')
       +p(ice,'M27 48 37 46 34 49 30 49Z')
       +p(blue,'M47 58 55 53 63 58 70 67 55 62Z')
       +p(ice,'M53 54 67 63 55 58Z');
    },
    // Vipers
    () => {
      const violet='#9750FC', dark='#601FCB', pale='#D7B5FF';
      return p(violet,'M3 32 20 12 50 3 80 12 97 32 94 60 77 80 50 98 23 80 6 60Z')
        +p(ink,'M7 34 22 15 50 7 78 15 93 34 90 58 74 78 50 93 26 78 10 58Z')
        +p(dark,'M11 35 25 18 50 10 75 18 89 35 86 57 71 74 50 89 29 74 14 57Z')
        +p(violet,'M13 44 12 35 26 18 50 10 74 18 88 35 87 44 74 26 50 19 26 26Z')
        +p(pale,'M16 35 26 18 50 10 74 18 84 35 71 22 50 15 29 22Z')
        +p(ink,'M17 37 32 22 50 17 68 22 83 37 78 59 50 89 22 59Z')
        +p(violet,'M21 33 35 25 50 21 65 25 79 33 70 48 72 56 63 65 50 56 37 65 28 56 30 48Z')
        +p(pale,'M25 33 50 24 75 33 61 31 50 39 39 31Z')
        +mirror(
          p(ink,'M18 29 41 37 46 49 33 47 24 42Z')
          +p(ice,'M24 35 39 40 41 45 32 43Z')
          +p(dark,'M34 38 38 39 36 44Z')
          +p(pale,'M28 52 41 48 47 50 38 55 37 60Z')
          +p(ice,'M31 55 41 54 38 62 42 75 34 69Z')
          +p(dark,'M27 52 35 55 36 60Z')
        )
        +p(ink,'M42 45 47 48 48 55 43 51Z M58 45 53 48 52 55 57 51Z')
        +p(violet,'M47 61 53 61 52 69 60 73 52 84 53 76 50 79 45 74 42 81 42 72 48 69Z');
    },
    // Kraken
    () => {
      const green='#1AE696', sea='#07876D', light='#ACFFE1';
      return p(green,'M5 26 15 30 21 17 33 7 50 4 67 7 79 17 85 30 95 26 99 44 96 66 82 80 69 80 64 89 50 98 36 89 31 80 18 80 4 66 1 44Z')
        +p(ink,'M8 32 17 36 24 20 35 10 50 8 65 10 76 20 83 36 92 32 95 45 93 64 80 76 66 76 61 86 50 93 39 86 34 76 20 76 7 64 5 45Z')
        +p(sea,'M22 35 27 22 37 14 50 11 63 14 73 22 78 35 66 53 50 67 34 53Z')
        +p(green,'M22 35 27 22 37 14 50 11 63 14 73 22 78 35 65 31 50 43 35 31Z')
        +p(light,'M28 29 35 17 50 11 65 17 72 29 59 20 50 19 41 20Z')
        +p(ice,'M30 27 35 17 50 11 65 17 70 27 61 18 50 15 39 18Z')
        +mirror(
          p(ink,'M20 31 42 38 46 48 36 51 24 43Z')
          +p(ice,'M26 37 40 42 42 46 34 45Z')
          +p(sea,'M24 42 37 52 28 63 14 61 11 38 17 46 17 51 23 55 30 52Z')
          +p(green,'M24 42 37 52 28 60 15 58 11 38 16 45 17 50 23 54 30 52Z')
          +p(green,'M9 55 20 64 31 62 40 51 46 55 36 70 23 73 14 67Z')
          +p(light,'M9 55 20 64 31 62 40 51 33 64 20 68Z')
          +p(green,'M46 59 48 74 43 80 47 87 38 79 39 70Z')
          +p(ice,'M46 59 46 73 42 78 42 71Z')
        )
        +p(green,'M43 40 50 44 57 40 54 53 50 60 46 53Z')
        +p(light,'M46 45 50 47 54 45 50 53Z');
    },
    // Panthers
    () => {
      const pink='#FF45AC', plum='#9F165D', pale='#FFADD8';
      return p(pink,'M4 19 19 8 34 14 51 10 66 14 80 7 97 18 94 37 87 43 94 63 82 64 73 81 50 97 27 81 18 64 6 63 13 43 6 37Z')
        +p(ink,'M8 21 20 12 34 18 51 14 66 18 80 11 93 20 90 35 83 42 89 60 79 61 70 78 50 92 30 78 21 61 11 60 17 42 10 35Z')
        +p(plum,'M15 23 22 16 35 22 50 18 65 22 78 16 85 23 79 39 85 57 73 58 67 76 50 85 33 76 27 58 15 57 21 39Z')
        +p(ink,'M21 37 31 25 50 20 69 25 79 37 75 51 62 68 50 69 38 68 25 51Z')
        +p(pink,'M26 33 36 23 50 17 64 23 74 33 61 27 50 25 39 27Z')
        +p(pale,'M35 24 50 17 65 24 50 21Z')
        +mirror(
          p(pink,'M14 34 12 23 21 15 32 22 21 25Z')
          +p(ink,'M20 18 26 22 20 23 16 27Z')
          +p(pink,'M19 39 30 32 46 42 44 49 35 41 29 37Z')
          +p(ice,'M26 40 40 45 42 50 32 47Z')
          +p(pink,'M17 55 26 44 34 52 26 50 36 56 30 56 36 65 24 56Z')
          +p(pale,'M30 57 41 51 48 56 43 62 34 62Z')
          +p(ice,'M34 62 42 62 40 75Z')
        )
        +p(pink,'M40 77 50 80 60 77 50 87Z M44 72 47 68 53 68 56 72 50 76Z')
        +p(ink,'M40 53 45 50 55 50 60 53 50 60Z')
        +p(pink,'M43 53 57 53 50 56Z');
    }

  ];
  clubs.forEach(t=>Object.assign(t,{kind:'club',country:'Italia',region:'EU'}));
  const nations = Object.entries(countryData).flatMap(([region,rows])=>rows.map(([code,country,mascot,color,roster])=>({
    country, mascot, region, code, name:country, city:country,color:'#'+color,kind:'nation',roster:roster || rosters[code].at(-1)
  })));
  const motifs = [];
  function register({roster,...team}) {
    const id=clubs.length;
    const numbers=[[1,4,8,10,17],[12,3,7,9,21],[1,5,14,18,22],[31,2,11,15,20],[1,6,8,10,27],[16,3,23,9,42]][id%6];
    clubs.push({...team,id,players:roster.split('|').map((name,i)=>({name,number:numbers[i]}))});
  }
  for(const [nation,rows] of Object.entries(leagues)) {
    const {country,region}=nations.find(n=>n.code===nation);
    rows.forEach(([city,mascot,code,color,motif],i)=>{
      motifs[clubs.length]=motif;
      register({country,region,city,mascot,code,color:'#'+color,kind:'club',name:city+' '+mascot,roster:rosters[nation][i]});
    });
  }
  nations.forEach(register);
  // Preserve the original 138 IDs so earlier saves still refer to the same teams.
  const expansionNations=[
    ['EU','RUS','Russia','Orsi','E92945','Egor Lapin|Vitali Gusev|German Yashin|Aleksandr Solin|Kamil Nesterov'],
    ['EU','DEN','Danimarca','Danish Dynamite','F12E4C','Jesper Berg|Morten Vang|Rasmus Larsen|Peter Holst|Søren Lund'],
    ['EU','NOR','Norvegia','Vichinghi','F7394F','Lars Nygaard|Nils Moe|Odd Eide|Anders Bakke|Henrik Lien'],
    ['EU','IRL','Irlanda','Verdi','13C68E','Owen Duffy|Conor Hayes|Finn O’Shea|Dylan Ryan|Ronan Nolan'],
    ['EU','AUT','Austria','Biancorossi','F12C42','Moritz Gruber|Florian Mayr|Patrick Kurz|Simon Huber|Anton Bauer'],
    ['EU','UKR','Ucraina','Gialloblù','FFDB24','Lev Romanenko|Artem Dorosh|Vasyl Honchar|Oleh Lysenko|Taras Holub'],
    ['EU','GRE','Grecia','Elleni','198CFF','Nikos Laskos|Vasilis Rallis|Petros Karras|Theo Drakos|Yannis Fotiou'],
    ['EU','CZE','Cechia','Leoni cechi','E92946','Marek Havel|Jiří Šimek|Jan Dušek|Tomáš Beneš|Ondřej Martínek'],
    ['AF','RSA','Sudafrica','Bafana Bafana','FFC819','Anele Mabuza|Sibusiso Mbatha|Siyabonga Dladla|Nkosinathi Kula|Sanele Zungu'],
    ['AF','CIV','Costa d’Avorio','Elefanti','FF841E','Issa Traoré|Armand Yao|Cédric Kassi|Paul Kouassi|Yves Koné'],
    ['AF','KEN','Kenya','Harambee Stars','F4293C','Simon Otieno|Eric Kamau|Eliud Njoroge|Moses Ouma|David Kibet'],
    ['AF','MLI','Mali','Aquile','F9CF25','Mamadou Kéita|Aliou Cissé|Yaya Sissoko|Baba Coulibaly|Adama Konaté'],
    ['AS','UAE','Emirati Arabi Uniti','Bianchi','F7FCFF','Khalid Rashid|Salem Hamad|Hassan Jaber|Zayed Naim|Yousef Zaki'],
    ['AS','PHI','Filippine','Azkals','277CFF','Paolo Cruz|Luis Bautista|Marco Garcia|Rico Manalo|Joel Reyes'],
    ['AS','SGP','Singapore','Leoni','FC3459','Bryan Lim|Shawn Tay|Isaac Goh|Ethan Tan|Azlan Rahim'],
    ['AS','MAS','Malaysia','Tigri della Malesia','FFCD26','Hafiz Rahman|Faiz Aziz|Azri Zulkifli|Arif Salleh|Zaki Ahmad']
  ];
  for (const [region,code,country,mascot,color,roster] of expansionNations){
    const national={country,mascot,region,code,name:country,city:country,color:'#'+color,kind:'nation',roster};
    nations.push(national);
    register(national);
  }
  const expansionClubs={
    ITA:[
      ['Venezia','Dragons','VEN','17DCB0','dragon'],
      ['Bologna','Rockets','BLQ','FF724B','rocket']
    ],
    ENG:[
      ['Birmingham','Inferno','BHM','FF4357','flame'],
      ['Sheffield','Arrows','SHF','68EC9C','arrow'],
      ['Brighton','Breakers','BHA','47D6FA','wave'],
      ['Nottingham','Bows','NOT','FFCD46','target']
    ],
    ESP:[
      ['Zaragoza','Fénix','ZAR','F24249','bird'],
      ['Vigo','Nautas','VIG','43C5FF','anchor'],
      ['Granada','Flechas','GRA','23DA94','arrow'],
      ['Alicante','Átomos','ALI','FFAB23','atom']
    ],
    GER:[
      ['Frankfurt','Falken','FRK','F14152','bird'],
      ['Stuttgart','Motor','STU','82F5B6','wheel'],
      ['Bremen','Anker','BRE','19BFBF','anchor'],
      ['Dresden','Drachen','DRE','FCCC2D','dragon']
    ],
    FRA:[
      ['Nantes','Étoiles','NAN','FFD827','star'],
      ['Rennes','Flèches','REN','F3424C','arrow'],
      ['Toulouse','Fusées','TLS','CB6BFA','rocket'],
      ['Strasbourg','Loups','STR','34C8F6','wolf']
    ],
    BRA:[
      ['Fortaleza','Feras','FOR','FF588E','cat'],
      ['Curitiba','Dragões','CTB','12E3B1','dragon'],
      ['Porto Alegre','Toros','POA','58AFF4','bull'],
      ['Belo Horizonte','Minas','BHZ','9983FF','diamond'],
      ['Santos','Âncoras','SAN','F2F9FF','anchor'],
      ['Natal','Sol','NAT','FF9E31','sun']
    ],
    ARG:[
      ['Tucumán','Relámpagos','TUC','34DBB4','flash'],
      ['Santa Fe','Soles','SFE','FF8E35','sun'],
      ['Mar del Plata','Olas','MDP','489BFC','wave'],
      ['Neuquén','Glaciares','NQN','E5FCFF','peak']
    ],
    USA:[
      ['Boston','Pilots','BOS','36E391','jet'],
      ['Atlanta','Talons','ATL','F74F6B','bird'],
      ['Denver','Ridge','DNV','FEC543','peak'],
      ['Detroit','Motors','DET','CCEDFF','wheel'],
      ['Philadelphia','Archers','PHL','28D3CF','target'],
      ['Las Vegas','Aces','LAS','F73547','diamond']
    ],
    MEX:[
      ['Mérida','Halcones','MER','F93C68','bird'],
      ['Toluca','Volcanes','TOL','FF8039','peak'],
      ['León','Verdes','LEO','44DE9A','cat'],
      ['Veracruz','Piratas','VER','AC8DFF','anchor']
    ],
    MAR:[
      ['Meknès','Ailes','MEK','F23551','jet'],
      ['Oujda','Cobra','OUJ','48DDF1','viper'],
      ['Kénitra','Loups','KNT','ED8129','wolf'],
      ['El Jadida','Dunes','JAD','F6E563','sun']
    ],
    EGY:[
      ['Port Said','Mariners','PSD','2DEBB1','anchor'],
      ['Mansoura','Sunrise','MNS','FFDA16','sun'],
      ['Tanta','Storm','TAN','936FFF','flash'],
      ['Ismailia','Wings','ISM','4590FF','jet']
    ],
    JPN:[
      ['Nagoya','Gear','NGY','FB752E','wheel'],
      ['Fukuoka','Katana','FUK','23C9EF','arrow'],
      ['Hiroshima','Cranes','HIR','F2F4FF','bird'],
      ['Sendai','Dragons','SND','14DF95','dragon']
    ],
    KOR:[
      ['Gwangju','Glow','GWJ','F92552','sun'],
      ['Ulsan','Steel','ULS','33DCA7','wheel'],
      ['Jeju','Tide','JEJ','FF8B2F','wave'],
      ['Pohang','Orbit','POH','8F72FF','atom']
    ],
    AUS:[
      ['Hobart','Hawks','HOB','E3475D','bird'],
      ['Darwin','Force','DRW','A96DFF','bull'],
      ['Gold Coast','Waves','GCO','F8CA3E','wave'],
      ['Newcastle','Rockets','NCL','00E7BF','rocket']
    ],
    NZL:[
      ['Dunedin','Royals','DUN','D76BFE','crown'],
      ['Tauranga','Suns','TAU','FF8427','sun'],
      ['Napier','Hawks','NPR','FFE025','bird'],
      ['Nelson','Mariners','NEL','27E792','anchor'],
      ['Rotorua','Fire','ROT','F3364F','flame'],
      ['Queenstown','Frost','ZQN','53D8FF','peak']
    ],
    RUS:[
      ['Mosca','Cosmos','MSK','FF324F','rocket'],
      ['San Pietroburgo','Aurora','SPB','33C2FB','anchor'],
      ['Kazan','Dragons','KZN','49E18E','dragon'],
      ['Novosibirsk','Arctic','NSK','DEF7FF','peak'],
      ['Ekaterinburg','Steel','EKB','B384FF','wheel'],
      ['Vladivostok','Orcas','VVO','098AFF','shark'],
      ['Soči','Solar','SOC','FFD932','sun'],
      ['Omsk','Wolves','OMS','FA7626','wolf'],
      ['Samara','Flight','SAM','17D3E5','jet'],
      ['Perm','Comets','PRM','F770C7','star'],
      ['Ufa','Bulls','UFA','EB415F','bull'],
      ['Volgograd','Volts','VLG','1FC3AF','flash']
    ],
    CHN:[
      ['Pechino','Dragons','PEK','F83C46','dragon'],
      ['Shanghai','Comets','SHA','288BFF','star'],
      ['Shenzhen','Fusion','SZX','F180FF','atom'],
      ['Guangzhou','Tigers','GZC','F8BB2E','cat'],
      ['Chengdu','Flames','CTU','F67B38','flame'],
      ['Wuhan','Wings','WUH','89EAF9','jet'],
      ['Hangzhou','Wave','HGH','34DEB3','wave'],
      ['Nanchino','Arrows','NKG','BE74F5','arrow'],
      ['Tianjin','Sailors','TSN','5ACBFF','anchor'],
      ['Xi’an','Guardians','XIA','F24C79','legion'],
      ['Chongqing','Spire','CKG','F9D52A','peak'],
      ['Qingdao','Storm','TAO','29CD99','flash']
    ],
    IND:[
      ['Mumbai','Monsoon','MUM','268BFF','wave'],
      ['Delhi','Kings','DEL','FFD93D','crown'],
      ['Bangalore','Orbit','BLR','FF4188','atom'],
      ['Chennai','Cobras','CHE','FF752F','viper'],
      ['Calcutta','Tigers','KOL','C276FC','cat'],
      ['Hyderabad','Stars','HYD','3DE5C2','star'],
      ['Ahmedabad','Arrows','AMD','5EE993','arrow'],
      ['Jaipur','Royals','JAI','F384C6','diamond'],
      ['Pune','Falcons','PUN','389DFE','bird'],
      ['Kochi','Tides','COK','08D9FA','anchor'],
      ['Lucknow','Chargers','LKO','FCD639','flash'],
      ['Chandigarh','Blaze','IXC','F6344C','flame']
    ],
    NGA:[
      ['Lagos','Thunder','LAG','20EB80','flash'],
      ['Abuja','Eagles','ABV','F8D93B','bird'],
      ['Kano','Stars','KAN','3A98FF','star'],
      ['Ibadan','Warriors','IBA','FE6042','legion'],
      ['Benin City','Kings','BEN','AF73FF','crown'],
      ['Port Harcourt','Waves','PHC','2FE5E0','wave'],
      ['Enugu','Fury','ENU','FF4C61','flame'],
      ['Jos','Summit','JOS','CEE7FF','peak'],
      ['Kaduna','Panthers','KAD','E7A230','cat'],
      ['Aba','Motion','ABA','51DEDB','wheel']
    ],
    RSA:[
      ['Johannesburg','Gold','JNB','FFD232','diamond'],
      ['Città del Capo','Surf','CPT','39CCEF','wave'],
      ['Durban','Sharks','DBN','18DD92','shark'],
      ['Pretoria','Storm','PTA','1B80FF','flash'],
      ['Bloemfontein','Heat','BFN','FF4749','flame'],
      ['Gqeberha','Jets','GQE','AB80FA','jet'],
      ['Soweto','Lions','SOW','FE902B','cat'],
      ['Kimberley','Miners','KIM','DAE6FF','diamond'],
      ['Polokwane','Rockets','PLK','E25595','rocket'],
      ['East London','Guard','ELS','35D6BC','legion']
    ]
  };
  const expansionSquads = {
    ITA:["Nicolò Zeni|Mattia Ruggeri|Andrea Brando|Diego Colli|Luca Pini", "Enea Motta|Filippo Verdi|Aldo Rizzi|Marco Tomasi|Luigi Fonti"],
    ENG:["Reuben Doyle|Henry Curtis|Adam Eccles|Rhys Goodwin|Ollie Ward", "Joseph Edson|Archie Hewitt|Billy Holt|Ashley Moss|Alfie Wilton", "Isaac Ford|Ethan Gleeson|Louis Vance|Josh Abbott|Will Drayton", "Lucas Fowler|James Coble|Jack Dodd|Daniel Westley|Lewis Grange"],
    ESP:["Aarón Leal|Diego Tejada|Unai Ibáñez|Biel Mestre|Eloy Ruiz", "Pau Pallarès|Pablo Seguí|Adrián Lobo|Sergio Morán|Víctor Saucedo", "Toni Vallés|Gerard Mena|Jaime Rey|Ismael Mesa|José Rivas", "Andreu Cid|Martín Pozo|Luis Llanos|Xavi Pardo|Juan Tejero"],
    GER:["Florian Heise|Lennart Blum|Dieter Kremer|Noah Krämer|Marius Rabe", "Jens Ullrich|Jan Dittrich|Uwe Hennig|Levin Faber|Erik Wirth", "Felix Kernert|Mats Knoll|Lukas Kuhl|Malte Voigt|Emil Brandner", "Marcel Pfaff|Tim Conrad|Simon Lenz|Bastian Roth|Rico Rohde"],
    FRA:["Romain Piquet|Yann Blanc|Cyril Fleury|Axel Cartier|Sacha Monnet", "Eliot Picard|Tom Vannier|Maxence Lacour|Simon Garnier|Denis Leray", "Jules Pelletier|Kilian Giraud|Idris Saulnier|Milan Morin|Luc Daudin", "Edgar Colin|Nino Ferret|Loïc Bonnard|Lucas Dupré|Alain Versin"],
    BRA:["Álvaro Costa|Arthur Lopes|Samuel Nobre|Bruno Falcão|Paulo Serrano", "Rui Marinho|Mário Vieira|Tiago Caldas|Heitor Faria|Lucas Cabral", "André Toledo|Gabriel Motta|Ricardo Pessoa|João Matos|Léo Madeira", "Júlio Freire|Thiago Camilo|Ciro Brito|Rogério Bastos|Enzo Cunha", "Davi Rios|Marcos Pacheco|Tito Nunes|Pedro Braga|Daniel Gama", "Rafael Jardim|Caio Miranda|Ruan Lopes|Hugo Teixeira|Yuri Navarro"],
    ARG:["Agustín Sosa|Alan Bazán|Juan Ledesma|Enzo Gaitán|Manuel Dávila", "Félix Sala|Lucas Vivas|Nicolás Arce|Ciro Bravo|Mateo Aquino", "Tomás Beltrán|Damián Díaz|Matías Ocampo|Axel Sarmiento|Valentín Leal", "Leo Muñoz|Ariel Padilla|Gaspar Videla|Pablo Caro|Thiago Benítez"],
    USA:["Cody Evans|Alex Towns|Eddie Wilson|Jack Mendez|Jamal Curtis", "Micah Kelley|Ellis Payne|Adrian Watts|Dante Fisher|Miles Brooks", "Dustin Lee|Nate Gallagher|Brett Choi|Wes Sandoval|Alan Foster", "Emmett Fox|Trevor Rice|Jared Hill|Luca Freeman|Matt Patel", "Brady Santos|Oliver Griffin|Jace Romero|Trey Conroy|Nico Landon", "Blake Norris|Dylan Keller|Sage Crowley|Ben Torrey|Corey Swain"],
    MEX:["Jesús Tapia|Aldo Rosales|Ernesto Ponce|Marco Betancur|Jorge Montes", "Luis Espina|Iván Serrano|César Solano|Juan Paredes|Mario Guajardo", "Mateo Trujillo|Gael Núñez|Diego Téllez|Óscar Posada|Ángel Rosas", "Enzo Velasco|Leonel Cano|Julián Robles|Uriel Villar|Tomás Román"],
    MAR:["Mehdi Alaoui|Samy Elmi|Khalid Tahri|Karim Basri|Nabil Kadiri", "Hakim Amiri|Adil Jawhari|Amin Zaki|Rachid Jaziri|Ali Cherkaoui", "Anwar Omari|Haroun Jabri|Omar Filali|Idriss Mansouri|Rayan Abassi", "Hamid Hariri|Saïd Sabri|Ayoub Saadi|Marwan Rahmi|Badr Naciri"],
    EGY:["Ibrahim Salem|Sherif Nagi|Younes Sami|Adel Ashraf|Mostafa Habib", "Ali Kamal|Amr Farid|Fady Hassan|Ismail Saleh|Yassin Helal", "Ramy Latif|Khalil Samir|Adam Riad|Hani Afifi|Ayman Marei", "Samy Shaker|Ziad Maher|Karim Salah|Eid Tarek|Fares Zidan"],
    JPN:["Sho Hirai|Hiro Endo|Toma Ando|Koki Araki|Shun Nishida", "Daichi Kanda|Yui Tokuda|Ren Sugita|Shota Yamada|Akio Hata", "Riku Aoki|Taku Miura|Yu Hatano|Yuto Usui|Daigo Sakai", "Kei Ono|Haru Miki|Rui Ishida|Jun Ishii|Minato Abe"],
    KOR:["Han-gyeol Kim|Jeong-woo Lee|Min-seok Jeon|Hyeon-jun Im|In-ho Cha", "Seo-woo Yoon|Hyun-jae Song|Jae-hyun Park|Seung-jin Kwon|Min-jae Ryu", "Jun-su Han|Jun-hui Gang|Jin-hyeok An|Ji-hoon Yeo|Ji-yong Seo", "Ye-jun Cha|Tae-hwan Lim|Ji-an Yang|Seong-ho Jang|Jun-ki No"],
    AUS:["Andy Farr|Owen Grant|Blake Davis|Tom Doyle|Jake Baxter", "Nick Wood|Theo Walsh|Miles Fraser|Luke Reid|Ryan Curtis", "Harley Turner|Nathan Grant|Toby Mathers|Joel Cotton|Kyle Ellis", "Dylan Glover|Oliver Atkinson|Gus Reed|Liam Collins|Ben Ridgway"],
    NZL:["Taika Wilson|Luke Marsh|Fraser Bell|Nathan Noble|Ollie Rangi", "Rawiri Kauri|Ben McLeod|Hugo Hale|Riley Dunn|Noah Murray", "Riki Smith|Devon Norton|James Calder|Nate Brown|Lachie Gray", "Jack Denham|Leo Barr|Trent Oates|Aaron Mata|Blake Tui", "Rewi Walker|Tyler Walsh|Ashton White|Josh King|Callum Mackay", "Hemi Collins|Tama Ward|Nick Taylor|Tom Green|Kobe Wills"],
    RUS:["Kirill Belykh|Ilya Krotov|Igor Maslov|Daniil Chagin|Viktor Glebov", "Sergey Valin|Pavel Ozhin|Anton Kazmin|Timur Sobin|Andrey Lugov", "Oleg Semkin|Stepan Vasin|Vlad Kornilov|Maxim Nekrasov|Maks Petrovsky", "Yuri Voronin|Fyodor Chernov|Gleb Radin|Denis Zimin|Dmitry Osokin", "Maksim Grunin|Alexei Berov|Lev Goltsev|Vasily Kirin|Nikolai Savelin", "Mikhail Dorin|Georgy Rusov|Ivan Tsvetkov|Nikita Bakulin|Yan Somov", "Bogdan Zhukov|Ruslan Ilin|Leonid Sazonov|Semyon Varlov|Roman Blinov", "Valery Malov|Tikhon Yudin|Artem Burov|Boris Svirin|Rodion Gromov", "Matvey Lukin|Mark Sinitsyn|Vladimir Volin|Alexey Dorofeev|Rinat Belkin", "Stanislav Ustin|Damir Reznik|Murat Aminov|Grigory Vlasin|Petr Shein", "Fedor Kholin|Vadim Ostrin|Arseny Titov|David Gorelov|Vladislav Nikitin", "Konstantin Fokin|Marat Karimov|Alan Dudin|Yakov Rybkin|Oskar Levin"],
    CHN:["Haoran Deng|Jiahao Guo|Yuchen Ma|Minghao Zhai|Zhenyu Luo", "Bo Wei|Qiang Gao|Tianyi He|Yifan Kang|Lei Xiong", "Junjie Huang|Haoyu Nie|Xiang Yu|Hongbo Wu|Yuhang Pei", "Cheng Yi|Han Wu|Mingze Hu|Jian Qin|Chenxi An", "Yuze Gao|Jie Wen|Zihao Peng|Pengfei Li|Hao Meng", "Guang Li|Liang Tao|Shijie Xie|Yong Wang|Fei He", "Ziyang Zhou|Shuo Feng|Zhou Fan|Kang Xue|Xiaoyu Kong", "Tianhao Tang|Yuan Gu|Yiming Zuo|Zhiyuan Ding|Dong Han", "Xiaolong Shen|Jianwei Cai|Weijie Ni|Yibo Lou|Yutong Su", "Yunfei Qiao|Gang Pan|Wenhao Sun|Xudong Fang|Xuan Yang", "Tao Zhao|Zhi Xie|Qingyuan Shu|Zheng Jiang|Rui Mao", "Xiaofeng Du|Yongjun Xu|Chao Zhuang|Kai Liu|Zhihao Tan"],
    IND:["Nikhil Rao|Rohit Pillai|Sahil Nair|Ajay Kapoor|Vivek Jain", "Arvind Babu|Pranav Garg|Tejas Gupta|Kabir Shah|Ishan Mishra", "Rajeev Bhat|Saurav Pal|Akash Ghosh|Aritra Dey|Rajat Mitra", "Faisal Rizvi|Arjun Sethi|Karan Dubey|Harsh Garg|Vijay Anand", "Keshav Gill|Tarun Sen|Gopal Chawla|Vikram Biswas|Nitesh Saha", "Naveen Reddy|Abhay Kumar|Rakesh Mistry|Rahul Khatri|Manish Verma", "Jai Nanda|Anil Prasad|Sachin Roy|Aditya Jha|Parth Joshi", "Suraj Saini|Bharat Bedi|Varun Menon|Mayank Khanna|Ishaan Chandra", "Arif Mir|Vikas Sheikh|Vishal Pandey|Alok Sharma|Nakul Yadav", "Amit Bajaj|Satish Dutt|Ankit Arora|Gaurav Trivedi|Ravi Chauhan", "Mohit Naik|Asif Khan|Omkar Patil|Shiv Desai|Vinay More", "Krish Iyer|Siddharth Bal|Akhil Varma|Dinesh Bose|Jayant Seth"],
    NGA:["Tunde Bakare|Ike Okorie|Seun Lawal|Adewale Ajayi|Dayo Ojo", "Kelechi Ndu|Nnamdi Nwosu|Chima Ekwe|Obinna Umeh|Ifeanyi Ibe", "Ahmed Garba|Bello Umar|Musa Balarabe|Yusuf Danladi|Ibrahim Bako", "Seyi Adeleke|Kunle Adeyemi|Jide Bello|Yemi Falana|Femi Adisa", "Chukwudi Eze|Emeka Obasi|Ikenna Okoli|Chinedu Uka|Uche Anozie", "Moses Udoh|Victor Ekong|Bassey Akpan|Ini Etim|Isaac Asuquo", "Abdul Hassan|Adamu Shehu|Umar Balogun|Sani Usman|Saidu Aliyu", "Tayo Akinola|Bola Alabi|Dare Oladele|Segun Afolabi|Kayode Adeola", "Chike Opara|Kene Ani|Chisom Nweke|Amadi Oke|Nduka Ezenwa", "Samson Idowu|Ebuka Okafor|Dele Odunsi|Jamiu Ganiyu|Tola Olayinka"],
    RSA:["Sizwe Dube|Arno Venter|Thabo Petersen|Trevor Nel|Mandla Nkosi", "Bongani Ndlovu|Lwazi Mthembu|Jaco Botha|Andile Khumalo|Kabelo Nene", "Wayne Davids|Dylan Adams|Hein Naudé|Theo Smit|Vusi Buthelezi", "Mandla Dlamini|Sandile Zulu|Musa Mkhize|Thulani Zondi|Sipho Gumede", "Aiden Jacobs|Ruan Erasmus|Keegan Williams|Ravi Naidoo|Dean Pillay", "Tshepo Molefe|Tumelo Mokoena|Lebohang Radebe|Sello Maseko|Kagiso Khosa", "Fanie Kruger|Johan Marais|Willem de Beer|Daan Meyer|Pieter Du Preez", "Luthando Gaba|Ayanda Jali|Zola Mbeki|Siyanda Ngcobo|Bheki Langa", "Lebo Motsepe|Thabo Mofokeng|Karabo Duma|Vuyo Hadebe|Mpho Mahlangu", "Craig Abrahams|Riaan Vlok|Kyle Isaacs|Nathan Swart|Kurt Daniels"]
  };
  for(const [nation,rows] of Object.entries(expansionClubs)){
    const {country,region}=nations.find(n=>n.code===nation);
    rows.forEach(([city,mascot,code,color,motif],i)=>{
      motifs[clubs.length]=motif;
      register({country,region,city,mascot,code,color:'#'+color,kind:'club',name:city+' '+mascot,roster:expansionSquads[nation][i]});
    });
  }
  const additions={"EU": "FIN Finlandia|SCO Scozia|WAL Galles|TUR Turchia|SRB Serbia|SVK Slovacchia|SVN Slovenia|ROU Romania|HUN Ungheria|ISL Islanda|ALB Albania|BUL Bulgaria", "SA": "BOL Bolivia|VEN Venezuela|GUY Guyana|SUR Suriname", "NA": "CUB Cuba|DOM Repubblica Dominicana|HAI Haiti|GUA Guatemala|SLV El Salvador|NCA Nicaragua|BLZ Belize|BAR Barbados|BAH Bahamas|CUR Curaçao|BER Bermuda|PUR Porto Rico", "AF": "UGA Uganda|ZAM Zambia|ZIM Zimbabwe|ETH Etiopia|ANG Angola|GAB Gabon|COD RD Congo|CGO Congo|LBA Libia|TAN Tanzania|BFA Burkina Faso|GUI Guinea|TOG Togo|BEN Benin|MOZ Mozambico|NAM Namibia|BOT Botswana|MAD Madagascar|CPV Capo Verde|RWA Ruanda", "AS": "IRN Iran|IRQ Iraq|QAT Qatar|JOR Giordania|OMA Oman|UZB Uzbekistan|BHR Bahrein|KUW Kuwait|PAK Pakistan|BAN Bangladesh|NEP Nepal|LBN Libano", "OC": "SAM Samoa|TGA Tonga|SOL Isole Salomone|VAN Vanuatu"};
  const family={EU:'Kovac Lund Novak Meyer Popov Ilic Berg Horvat Stan Petrov',AF:'Diallo Traoré Banda Mensah Kamara Mwangi Kone Ba Touré Sow',NA:'Torres Brown James Alvarez Davis Rivera Cruz Hill Clarke Reyes',SA:'Diaz Silva Ramos Vega Suarez Lima Paz Ortiz Lopez Flores',AS:'Ali Rahman Khan Abbas Karim Musa Nasir Omar Hamid Nabil',OC:'Tui Latu Vea Tane Mali Manu Moa Sia Teo Pita'};
  for(const [region,items] of Object.entries(additions))items.split('|').forEach((item,j)=>{
    const code=item.slice(0,3),country=item.slice(4),id=clubs.length;
    const first='Alex Leo Dan Sam Max Eli Ian Nico Kai Aron Noah Liam Joel Victor Pablo Ben Theo Omar Rafael Tom Sami Daniel Hugo Adam'.split(' ');
    const roster=Array.from({length:5},(_,i)=>first[(j+5*i+id)%first.length]+' '+family[region].split(' ')[(j+3*i)%10]).join('|');
    register({country,city:country,name:country,code,region,kind:'nation',mascot:code,roster,color:['#CC2747','#1266C6','#208957','#CF640B','#5939C1','#11528E'][id%6]})
  });
  // Keep the original IDs stable for imported seasons.
  const expansion={
    ITA:'Trento Verona Parma Bari Cagliari Brescia Trieste Pisa Lecce Padova',
    GER:'Bonn Mainz Bochum Hannover Augsburg Freiburg Düsseldorf Nürnberg Kiel Essen',
    FRA:'Monaco Metz Dijon Brest Lens Montpellier Angers Nancy Caen Reims',
    USA:'Austin Portland Nashville Phoenix Orlando Houston Milwaukee Baltimore Minneapolis Charlotte',
    JPN:'Chiba Shizuoka Niigata Okayama Kawasaki Nara Kanazawa Nagasaki Kumamoto Oita',
    KOR:'Gimpo Ansan Seongnam Gwangyang Cheonan Asan Cheongju Gangneung Changwon Anyang',
    CHN:'Dalian Wuxi Xiamen Harbin Changsha Ningbo Kunming Fuzhou Shenyang Jinan',
    RUS:'Tula Saratov Orenburg Irkutsk Krasnodar Kursk Kaliningrad Tomsk Tver Voronež',
    ESP:'Oviedo Cádiz Murcia Córdoba Valladolid Mallorca Salamanca Tenerife Elche Santander',
    ENG:'Derby Cardiff Hull Burnley Leicester Norwich Southampton Portsmouth Coventry Sunderland',
    BRA:'Goiânia Vitória Florianópolis Belém Cuiabá Maceió Campinas Joinville Londrina Aracaju',
    ARG:'Quilmes Lanús Tigre Morón Posadas Paraná Tandil Jujuy Pilar Rafaela',
    AUS:'Wollongong Geelong Townsville Cairns Bendigo Ballarat Launceston Toowoomba Darwin-Nord Rockhampton',
    POR:'Lisboa Porto Braga Faro Coimbra Aveiro Funchal Guimarães Setúbal Leiria',
    NED:'Amsterdam Rotterdam Eindhoven Utrecht Alkmaar Arnhem Groningen Breda Enschede Zwolle',
    BEL:'Bruxelles Brugge Gent Anversa Genk Liegi Charleroi Mechelen Leuven Mons',
    AUT:'Vienna Graz Linz Salisburgo Innsbruck Klagenfurt Villach Wels Bregenz Lienz',
    SUI:'Zurigo Berna Lugano Basilea Ginevra Lucerna Losanna Sion Winterthur Friburgo',
    TUR:'Istanbul Ankara Izmir Bursa Trabzon Antalya Konya Adana Kayseri Samsun'
  };
  const local={
    ITA:'Aquila|Scaligeri|Ducali|Levante|Nuraghe|Leonessa|Bora|Arno|Salento|Euganei',
    GER:'Rheinwerk|Goldrad|Stahl|Rotstern|Fugger|Waldgeist|Rheingold|Burg|Hafen|Kohle',
    FRA:'Azur|Grenats|Ducs|Océan|Mineurs|Monts|Atlantique|Lorraine|Vikings|Couronne',
    USA:'Outlaws|Timber|Amplifiers|Sunburst|Orbit|Apollos|Foundry|Harbor|Northstars|Flight',
    JPN:'Raijin|Fuji|Yuki|Momotaro|Mirai|Shika|Kinpaku|Minato|Kuma|Onsen',
    KOR:'Skyway|Hwarang|Steel|Baekho|Dragon|Onyang|Jikji|Wave|Mecha|Hanul',
    CHN:'Haifeng|Taihu|Gulang|Ice City|Xiang|Yong|Spring|Min|Liaoning|Springs',
    RUS:'Arsenal|Volga|Steppe|Baikal|Kuban|Magnit|Baltika|Sibir|Zvezda|Don',
    ESP:'Astures|Bahía|Huerta|Califas|Castilla|Tramuntana|Tormes|Teide|Palmeral|Cantabria',
    ENG:'Railway|Dragons|Dockers|Claret|Crown|Fens|Solent|Admirals|Gearworks|Wearside',
    BRA:'Cerrado|Ilha|Maré|Amazônia|Pantanal|Corais|Bandeira|Ferro|Café|Sergipe',
    ARG:'Cerveceros|Sur|Delta|Oeste|Misiones|Río|Sierras|Puna|Pampa|Crema',
    AUS:'Forge|Bay|Reef|Cyclones|Quartz|Goldrush|Tassie|Range|Territory|Drovers',
    POR:'Luz|Douro|Pedreira|Algarve|Académicos|Ria|Madeira|Castelo|Sado|Lis',
    NED:'Gracht|Haven|Volt|Domstad|Kaas|Rijn|Noord|Brabant|Twente|IJssel',
    BEL:'Étoile|Kroon|Lys|Diamant|Carbon|Meuse|Acier|Dijle|Campus|Borinage',
    AUT:'Donau|Mur|Stahlwerk|Kristall|Tirol|See|Alpen|Traun|Bodensee|Dolomiten',
    SUI:'Limmat|Aare|Ceresio|Rhein|Léman|Pilatus|Olympique|Valais|Eis|Sarine',
    TUR:'Boğaz|Anadolu|Ege|Uludağ|Karadeniz|Toros|Selçuk|Seyhan|Erciyes|Kuzey'
  };
  for(const [key,cities] of Object.entries(expansion)){
    const nation=clubs.find(t=>t.kind==='nation'&&t.code===key),{country,region}=nation;
    const source=clubs.filter(t=>t.kind==='club'&&t.country===country),tier=source.length?'B':'A';
    const pool=(source.length?source:[nation]).flatMap(t=>t.players.map(p=>p.name.split(' ')));
    cities.split(' ').forEach((city,j)=>{
      const id=clubs.length,mascot=local[key].split("|")[j];
      const code=city.normalize('NFD').replace(/[^a-zA-Z]/g,'').slice(0,3).toUpperCase();
      const roster=Array.from({length:5},(_,i)=>{
        const f=pool[(j*5+i)%pool.length],l=pool[(j*7+3*i+4)%pool.length];
        return (source.length?f[0]:['Max','Leo','Erik','Luca','Alex','Tom','Mika','Noah','Julian','Sam'][j])+' '+l.slice(1).join(' ')
      }).join('|');
      motifs[id]=['wolf','bird','bull','legion','shark','viper','kraken','cat'][id%8];
      register({country,city,name:j%3===0?mascot+' '+city:city+' '+mascot,mascot,code,region,kind:'club',tier,roster,color:['#e53852','#1873dc','#2c9b57','#f28f13','#723bcc','#22afbf','#364469'][id%7]})
    })
  }
  const club = x => clubs[x?.id ?? x] || clubs[0];
  const rgb=color=>color.slice(1).match(/../g).map(s=>parseInt(s,16));
  const distance=(a,b)=>{
    const [r,g,b1]=rgb(a), [s,h,b2]=rgb(b);
    return Math.hypot((r-s)*.95,(g-h)*1.12,(b1-b2)*.87);
  };
  window.kits=(a,b)=>{
    const pair = [a,b].map(x => ({...club(x), players:club(x).players.map(p=>({...p}))}));
    const home=pair[0].color, away=pair[1].color;
    if(distance(home,away)<155) {
      pair[1].color=['#F6FAFF','#0D62EB','#F02858','#11DAA4','#FFD628'].sort((x,y)=>distance(y,home)-distance(x,home))[0];
    }
    return pair;
  };
  window.CLUBS=clubs;
  const box=(fill,x=0,y=0,w=100,h=100)=>'<rect fill="'+fill+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
  const disk=(fill,x,y,r)=>'<circle fill="'+fill+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const group=(transform,s)=>'<g transform="'+transform+'">'+s+'</g>';
  function star(fill,x=50,y=44,r=10,n=5,ratio=.4,angle=0) {
    const points=Array.from({length:2*n},(_,i)=>{
      const a=i*Math.PI/n+angle, l=i%2?r*ratio:r;
      return [(x+Math.sin(a)*l).toFixed(2),(y-Math.cos(a)*l).toFixed(2)].join(' ');
    });
    return p(fill,'M'+points.join(' ')+'Z');
  }
  const shade=(hex,k)=>'#'+rgb(hex).map(v=>Math.max(0,Math.min(255,Math.round(v*k))).toString(16).padStart(2,'0')).join('');
  const marks={
    dragon:c=>p(c,'M7 60 14 42 39 31 50 12 50 25 86 5 71 30 95 26 72 49 86 47 54 88 38 78 57 59 35 65 21 59 10 69Z')
      +p(ice,'M22 40 41 34 62 26 53 38 35 46Z M13 55 18 47 32 45 26 55 20 52Z M37 62 44 60 40 70Z M52 77 65 58 61 74Z')
      +p(ink,'M23 43 57 34 43 48 32 46Z M29 57 59 50 39 61Z')
      +p(c,'M33 42 48 38 42 44Z'),
    rocket:c=>p(c,'M22 54 14 85 43 73 59 83 65 65 57 57 80 37 87 9 58 14 37 36 28 29 10 35Z')
      +p(ice,'M19 48 12 38 27 33 32 37Z M48 68 58 61 63 66 58 77Z M22 62 14 82 35 73Z M30 52 60 18 82 12 49 48Z')
      +disk(ink,62,33,12)+disk(ice,62,33,7)+p(ink,'M27 58 37 47 51 60 41 71Z'),
    arrow:c=>p(c,'M10 73 29 53 39 53 62 30 35 33 56 13 88 10 85 43 66 64 68 37 45 61 45 72 25 91 26 74Z')
      +p(ice,'M47 29 58 17 81 15 37 60 20 68 66 24Z'),
    target:c=>disk(c,46,49,39)+disk(ink,46,49,30)+disk(ice,46,49,22)+disk(ink,46,49,15)+disk(c,46,49,8)
      +p(ink,'M37 58 72 5 99 23Z')+p(c,'M41 54 66 26 66 15 84 1 82 18 97 17 82 33 71 33Z'),
    wheel:c=>star(c,50,48,46,10,.77)+disk(ink,50,48,32)+disk(c,50,48,26)+disk(ink,50,48,20)
      +star(ice,50,48,22,6,.35)+disk(ink,50,48,5),
    atom:c=>[-60,0,60].map(angle=>'<ellipse cx="50" cy="48" rx="44" ry="16" stroke="'+c+'" stroke-width="5.6" transform="rotate('+angle+' 50 48)" fill="none"/>').join('')
      +disk(ice,50,48,9)+disk(ice,73,11,6)+disk(ice,6,48,6)+disk(ice,73,85,6),
    jet:c=>p(c,'M50 1 58 20 60 36 94 58 94 69 60 58 57 74 68 82 68 91 50 85 32 91 32 82 43 74 40 58 6 69 6 58 40 36 42 20Z')
      +p(ice,'M50 2 50 83 44 74 45 22Z M42 41 40 49 8 61Z M58 41 60 49 92 61Z')+p(ink,'M46 26 50 21 54 26 55 37 50 32 45 37Z'),
    crown:c=>p(c,'M7 23 31 43 50 9 69 43 93 23 81 72 19 72Z M21 77H79V85H21Z')
      +p(ice,'M7 23 27 47 21 59Z M50 9 57 42 50 52 43 42Z M93 23 73 47 79 59Z')
      +p(ink,'M50 46 61 57 50 68 39 57Z'),
    diamond:c=>p(c,'M5 38 25 14H75L95 38 50 91Z')+p(ink,'M13 38 28 20H72L87 38 50 81Z')
      +p(ice,'M17 37 29 22 41 22 32 37Z M36 37 46 22H54L64 37Z M59 22H72L84 37H69Z')
      +p(c,'M18 42H32L46 72Z M36 42H64L50 76Z M68 42H82L54 72Z'),
    anchor:c=>disk(c,50,21,14)+disk(ink,50,21,6)+p(c,'M44 28H56V37H70V46H56V74Q75 69 77 57L68 58 86 43 93 65 85 60Q77 84 50 92 23 84 15 60L7 65 14 43 32 58 23 57Q25 69 44 74Z')
      +p(ice,'M46 35H50V88L46 78Z M11 58 15 46 23 53 16 51Z M89 58 85 46 77 53 84 51Z'),
    flame:c=>p(c,'M49 93Q9 81 20 40L30 53Q49 33 37 3 65 17 64 50L79 28Q96 75 49 93Z')
      +p(ice,'M48 87Q24 78 38 56L41 65Q56 52 52 33 79 70 48 87Z')+p(ink,'M50 87Q38 76 52 62 62 77 50 87Z'),
    star:c=>star(c,50,50,49,5,.5)+star(ink,50,50,36,5,.5)+star(ice,50,50,27,5,.5),
    flash:c=>p(c,'M41 8H86L58 36H83L20 97 38 57H15Z')+p(ice,'M45 13H72L35 48H57L29 84 46 52H26Z'),
    sun:c=>star(c,50,50,48,12,.64)+disk(ink,50,50,25)+disk(c,50,50,20)+p(ice,'M35 53Q36 31 58 36Z'),
    peak:c=>p(c,'M2 80 27 33 34 44 52 8 70 46 76 36 98 80Z')
      +p(ice,'M52 8 28 56 46 43 55 52 57 41 72 55Z M27 33 13 61 27 49 31 54 34 44Z')
      +p(ink,'M14 74 28 57 34 65 48 50 56 60 62 53 83 74H68L52 64 40 74Z'),
    wave:c=>p(c,'M4 78Q29 68 31 45 37 9 67 15 84 18 89 44 64 25 64 52 67 71 94 58 78 83 52 81Z')
      +p(ice,'M14 75Q42 55 40 37 59 10 79 32 55 20 55 53 60 73 80 68 54 82 43 60Z')
  };
  const monogram={
    A:'M0 10V3L3 0H5L8 3V10M0 6H8', B:'M0 10V0H6L8 2V3L6 5H0M6 5 8 7V8L6 10H0',
    C:'M8 2 6 0H2L0 2V8L2 10H6L8 8', D:'M0 0H5L8 3V7L5 10H0Z', E:'M8 0H0V10H8M0 5H6',
    F:'M8 0H0V10M0 5H6',G:'M8 2 6 0H2L0 2V8L2 10H8V5H5',H:'M0 0V10M0 5H8M8 0V10',
    I:'M1 0H7M4 0V10M1 10H7',J:'M8 0V8L6 10H2L0 8V7',K:'M0 0V10M8 0 0 6M4 3 8 10',
    L:'M0 0V10H8',M:'M0 10V0L4 5 8 0V10',N:'M0 10V0L8 10V0',O:'M0 2 2 0H6L8 2V8L6 10H2L0 8Z',
    P:'M0 10V0H6L8 2V4L6 6H0',Q:'M0 2 2 0H6L8 2V8L6 10H2L0 8Z M5 7 8 10',
    R:'M0 10V0H6L8 2V3L6 5H0M4 5 8 10',S:'M8 0H2L0 2V4L2 5H6L8 6V8L6 10H0',
    T:'M0 0H8M4 0V10',U:'M0 0V8L2 10H6L8 8V0',V:'M0 0V4L4 10 8 4V0',
    W:'M0 0V10L4 6 8 10V0',X:'M0 0 8 10M8 0 0 10',Y:'M0 0 4 5 8 0M4 5V10',Z:'M0 0H8L0 10H8'
  };
  const seals=[
    'M50 2 93 17 97 56 78 83 50 98 22 83 3 56 7 17Z',
    'M15 4H85L98 21 89 67 50 98 11 67 2 21Z',
    'M50 2 96 14 91 61 78 80 50 98 22 80 9 61 4 14Z',
    'M31 3H69L97 30 88 71 50 98 12 71 3 30Z'
  ];
  function teamBadge(team){
    const {id,code,color}=team;
    const motif=motifs[id], shape=seals[id%seals.length];
    const indexes=['wolf','bird','bull','legion','shark','viper','kraken','cat'];
    const symbol=marks[motif]?marks[motif](color):emblems[indexes.indexOf(motif)]().replace(/#[a-fA-F0-9]{6}/g,value=>{
      const light=Math.max(...rgb(value));
      return value===ink?ink:light<200?shade(color,.62):light<247?shade(color,.9):color;
    });
    const text=code.split('').map((ch,i)=>'<path d="'+monogram[ch]+'" transform="translate('+i*13+' 0)" stroke-width="2.6" stroke-linejoin="bevel" stroke-linecap="square" fill="none" stroke="#fff"/>').join('');
    return p(color,shape)+group('translate(4 4) scale(.92)',p(ink,shape))
      +group('translate(8 8) scale(.84)',p(shade(color,.45),shape))
      +group('translate(11 11) scale(.78)',p(ink,shape))
      +p(shade(color,.28),'M13 42 77 16 85 38 28 64 18 61Z')
      +group('translate(17 5) scale(.66)',symbol)
      +p(color,'M7 60 50 63 93 60 80 82 50 84 20 82Z')
      +p(ink,'M12 63 50 65 88 63 78 79 50 82 22 79Z')
      +group('translate(33 67) scale(1 1.17)',text);
  }
  function flag(code) {
    const R='#EF243D',G='#009C56',B='#1849AA',N='#0D2C71',Y='#FFDC22',W='#FFF',K='#161A23',C='#6BCFFC';
    const hor=(a,b,c)=>box(a)+box(b,0,c?32:44,100,70)+(c?box(c,0,57,100,43):'');
    const ver=(a,b,c)=>box(a)+box(b,c?34:50,0,70)+(c?box(c,66,0,34):'');
    const cross=(a,b)=>box(a)+box(b,42,0,16)+box(b,0,36,100,16);
    const sun=(x,y,r)=>star('#F5A919',x,y,r,12,.64)+disk(Y,x,y,r*.55);
    const crescent=(a,b,x,y)=>disk(a,x,y,15)+disk(b,x+6,y-2,12)+star(a,x+8,y,7,5,.43,.3);
    const union=box(N,3,6,49,39)+p(W,'M3 7 11 7 52 38V45H45L3 15Z M3 38 45 7H52V14L10 45H3Z')
        +p(R,'M3 9 49 45H52L5 7H3Z M3 41 48 7H52L3 45Z')
        +box(W,22,6,11,39)+box(W,3,20,49,11)+box(R,25,6,5,39)+box(R,3,23,49,5);
    const southern=(nz)=>[[74,21],[59,39],[84,36],[72,65]].map(([x,y])=>star(W,x,y,6,5,.5)+(nz?star(R,x,y,4.2):'')).join('');
    const stripe=(a,b,c)=>box(a)+box(b,0,43,100,57)+box(c,0,61,100,39);
    const latinSeal=disk(W,50,44,10)+disk('#DEAD24',50,44,8)+disk(B,50,44,6)+star(Y,50,44,5);
    switch(code){
      case 'RUS': return hor(W,'#1353BD','#E32E38');
      case 'DEN': return box('#C8193F')+box(W,30,0,13)+box(W,0,37,100,13);
      case 'NOR': return box('#D72642')+box(W,29,0,18)+box(W,0,35,100,18)+box(N,33,0,10)+box(N,0,39,100,10);
      case 'IRL': return ver('#009664',W,'#FF873F');
      case 'AUT': return hor(R,W,R);
      case 'UKR': return hor('#006BD6','#FFD625');
      case 'GRE': return box('#0A68C0')+[14,32,50,68].map(y=>box(W,0,y,100,9)).join('')+box('#0A68C0',0,0,48,50)+box(W,23,0,9,50)+box(W,0,23,48,9);
      case 'CZE': return hor(W,'#D32A2E')+p(N,'M0 0 56 44 0 88Z');
      case 'RSA': return hor('#E43836','#1A4EAA')+p(W,'M0 -8 51 29H100V59H51L0 95Z')+p('#008955','M0 -1 48 35H100V53H48L0 89Z')+p('#FFB822','M0 13 40 44 0 75Z')+p(K,'M0 21 31 44 0 67Z');
      case 'CIV': return ver('#FF831B',W,'#009B59');
      case 'KEN': return hor(K,'#BB092C','#007547')+box(W,0,29,100,4)+box(W,0,56,100,4)+p(W,'M32 13 35 13 68 74 65 74Z M65 13 68 13 35 74 32 74Z')
        +p(K,'M50 18Q25 44 50 71 75 44 50 18Z')+p('#B6002A','M50 18Q34 44 50 71 66 44 50 18Z')+p(W,'M50 19 53 44 50 70 47 44Z');
      case 'MLI': return ver('#12B95A','#FCD426','#EB2632');
      case 'UAE': return hor('#009558',W,K)+box('#F42736',0,0,31);
      case 'PHI': return hor('#063EA3','#DA1C34')+p(W,'M0 0 66 44 0 88Z')+sun(29,44,13)+star(Y,16,19,4)+star(Y,54,44,4)+star(Y,16,69,4);
      case 'SGP': return hor('#EB1A3A',W)+disk(W,29,26,15)+disk('#EB1A3A',35,26,14)+[[36,17],[44,23],[41,33],[31,33],[28,23]].map(([x,y])=>star(W,x,y,3.8)).join('');
      case 'MAS': return box(W)+Array.from({length:7},(_,i)=>box('#E61A32',0,5+i*12,100,6)).join('')+box('#103473',0,0,54,47)+disk(Y,27,27,16)+disk('#103473',32,27,14)+star(Y,38,27,10,14,.5);
      case 'ITA': return ver(G,W,R);
      case 'ENG': return cross(W,'#D71932');
      case 'ESP': return hor('#DB1134',Y,'#DB1134')+box(Y,0,24,100,40)+box('#C5213D',30,37,12,16)+box(W,27,37,3,14)+box(W,42,37,3,14)+star('#C5213D',36,34,6);
      case 'GER': return hor(K,'#E22228','#FFCD16');
      case 'FRA': return ver(N,W,R);
      case 'POR': return box(R)+box('#00843C',0,0,42)+disk(Y,42,43,14)+p(R,'M33 33H51V47L42 55 33 47Z')+p(W,'M36 36H48V46L42 51 36 46Z')+disk(N,42,43,3);
      case 'NED': return hor('#C7253D',W,B);
      case 'BEL': return ver(K,Y,R);
      case 'SUI': return box('#F02025')+box(W,42,19,16,50)+box(W,25,36,50,16);
      case 'POL': return hor(W,'#E21A48');
      case 'CRO': return hor(R,W,N)+Array.from({length:5},(_,i)=>Array.from({length:5},(_,j)=>box((i+j)%2?W:R,37.5+5*i,32+5*j,5,5)).join('')).join('')+p(B,'M37 32 37 25 43 27 50 23 57 27 63 25V32Z');
      case 'SWE': return box('#0566AA')+box(Y,31,0,15)+box(Y,0,36,100,15);
      case 'BRA': return box('#009A52')+p(Y,'M9 42 50 14 91 42 50 71Z')+disk(N,50,42,18)+p(W,'M32 36Q53 32 68 47L66 50Q47 36 32 39Z')+star(W,46,48,3)+star(W,55,52,2)+star(W,56,35,2);
      case 'ARG': return hor('#77C6F4',W,'#77C6F4')+sun(50,44,12);
      case 'COL': return stripe(Y,B,R);
      case 'URU': return box(W)+[15,33,51,69].map(y=>box(B,0,y,100,9)).join('')+box(W,0,0,46,42)+sun(28,26,15);
      case 'PAR': return hor(R,W,B)+latinSeal;
      case 'PER': return ver(R,W,R);
      case 'ECU': return stripe(Y,B,R)+latinSeal+p(K,'M29 32 46 34 50 30 54 34 71 32 50 40Z');
      case 'CHI': return hor(W,R)+box(B,0,0,44,44)+star(W,26,26,13);
      case 'USA': return box(W)+Array.from({length:7},(_,i)=>box('#CE2141',0,6+i*12,100,6)).join('')+box(N,0,0,52,48)+Array.from({length:4},(_,i)=>Array.from({length:5},(_,j)=>star(W,13+j*8+i%2*3,16+i*9,2.4)).join('')).join('');
      case 'MEX': return ver('#008659',W,R)+p('#117B42','M36 46Q50 62 64 46Q52 72 36 46Z')+p('#AC7025','M39 32 56 35 61 47 54 44 59 52 42 51 47 46 40 39 48 41Z')+disk(Y,44,36,2);
      case 'CAN': return ver('#F51D33',W,'#F51D33')+box(W,23,0,54)+p('#EF1728','M50 18 55 31 62 28 59 43 67 36 69 40 76 38 71 49 74 51 59 57 62 63 52 61 52 72 48 72 48 61 38 63 41 57 26 51 29 49 24 38 31 40 33 36 41 43 38 28 45 31Z');
      case 'CRC': return box(B)+box(W,0,19,100,50)+box(R,0,31,100,26);
      case 'JAM': return box(G)+p(K,'M0 5 50 44 0 84Z M100 5 50 44 100 84Z')+p(Y,'M0 1 50 38 100 1V14L57 44 100 76V88L50 51 0 88V76L43 44 0 14Z');
      case 'PAN': return box(W)+box(R,50,0,50,43)+box(B,0,43,50,57)+star(B,28,26,11)+star(R,68,59,11);
      case 'HON': return hor('#00A9D0',W,'#00A9D0')+[[50,44],[37,38],[37,50],[63,38],[63,50]].map(([x,y])=>star('#00A9D0',x,y,4)).join('');
      case 'TRI': return box(R)+p(W,'M0 0H25L100 67V99H84L0 27Z')+p(K,'M0 0H16L100 75V99H94L0 19Z');
      case 'MAR': return box('#D92236')+'<path d="M50 20 64 64 27 36H73L36 64Z" stroke="#006335" stroke-width="4.3" fill="none"/>';
      case 'EGY': return hor(R,W,K)+p('#C19632','M40 35 48 37 48 33H53V37L60 35V50L52 46 56 54H44L48 46 40 50Z');
      case 'NGA': return ver('#008E56',W,'#008E56');
      case 'GHA': return hor(R,Y,G)+star(K,50,44,14);
      case 'SEN': return ver(G,Y,R)+star(G,50,44,14);
      case 'CMR': return ver(G,R,Y)+star(Y,50,44,14);
      case 'TUN': return box(R)+disk(W,50,44,22)+crescent(R,W,47,44);
      case 'ALG': return ver('#008560',W)+crescent(R,W,48,44);
      case 'JPN': return box(W)+disk('#CE103B',50,44,21);
      case 'KOR': return box(W)+disk('#15439D',50,43,19)+p('#D22347','M31 43A19 19 0 0 1 69 43A9.5 9.5 0 1 0 50 43A9.5 9.5 0 1 1 31 43Z')+
        [[26,23,-54],[74,23,54],[28,63,54],[72,63,-54]].map(([x,y,a],i)=>group('translate('+x+' '+y+') rotate('+a+')',[-5,0,5].map((dy,j)=>box(K,-8,dy-1.6,16,3.2)+(i===3||i===1&&j!==1||i===2&&j===1?box(W,-1.7,dy-2,3.4,4):'')).join(''))).join('');
      case 'CHN': return box('#EA2325')+star(Y,28,31,15)+[[47,14],[54,25],[54,38],[47,50]].map(([x,y])=>star(Y,x,y,4.5)).join('');
      case 'IND': return hor('#FF952E',W,'#158938')+disk(N,50,44,11)+disk(W,50,44,9)+star(N,50,44,10,24,.24);
      case 'KSA': return box('#007749')+p(W,'M47 54 49 34Q39 34 35 44 33 33 43 30 30 29 26 36 28 23 44 24 37 16 31 20 40 12 50 23 60 12 69 20 63 16 56 24 72 23 74 36 70 29 57 30 67 33 65 44 61 34 51 34L53 54Z M24 59H75L66 63H30Z');
      case 'THA': return box('#CE1139')+box(W,0,18,100,52)+box(N,0,30,100,28);
      case 'VIE': return box('#E31D28')+star(Y,50,43,25);
      case 'IDN': return hor(R,W);
      case 'AUS': return box(N)+union+southern(false)+star(W,30,61,11,7,.5)+star(W,77,47,3);
      case 'NZL': return box('#062A6D')+union+southern(true);
      case 'FIJ': return box('#77C9F0')+union+group('translate(67 43) scale(.29)',p(W,'M0 0H100V71L50 100 0 71Z')+box(R,0,0,100,24)+box(R,0,50,100,10)+box(R,45,0,10,97)+disk(G,24,38,9)+disk(Y,76,38,9));
      case 'PNG': return box(K)+p('#DF1231','M0 0H100V94Z')+[[24,35],[16,49],[35,52],[30,67],[40,62]].map(([x,y])=>star(W,x,y,5)).join('')+p(Y,'M49 33 58 26 57 17 67 24 81 20 73 32Q89 33 81 47L69 36Q78 48 69 53 73 39 63 35Z');
    }
    return box(W);
  }
  function nationBadge(team) {
    const cap='M50 2 94 11V45Q94 77 50 98 6 77 6 45V11Z';
    return '<defs><clipPath id="vbshield'+team.id+'"><path d="'+cap+'"/></clipPath></defs>'
      +p('#DAEDFF',cap)+group('translate(2 2) scale(.96)',p(ink,cap))+
      group('translate(4 4) scale(.92)','<g clip-path="url(#vbshield'+team.id+')">'+(team.id>=274?box(team.color)+'<text x="50" y="58" fill="white" text-anchor="middle" font-size="29" font-weight="900">'+team.code+'</text>':flag(team.code))+
        '<path d="M0 4H100L0 58Z" fill="#FFF" opacity=".09"/><path d="M50 62 100 46V100H0V46Z" fill="#04122B" opacity=".12"/></g>');
  }
  const logos=clubs.map(team=>'<svg class="crest" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+(emblems[team.id]?.() ?? (team.kind==='nation'?nationBadge(team):teamBadge(team)))+'</svg>');
  // Keep clip paths local even when a hidden fixture and a live match show the same team.
  let badgeSerial=0;
  window.crest=id=>{
    const team=club(id), svg=logos[team.id];
    return team.kind==='nation'?'<img class="crest vbFlag" src="flags/'+team.code+'.png" alt="" title="'+team.name+'">':svg;
  };

})();
