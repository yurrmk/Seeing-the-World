// Real photos from Wikimedia Commons. Keep these credits: most licences require them.
const PHOTOS={
 "st-lucia": {
  "alt": "The two Pitons glowing at dusk, St. Lucia",
  "title": "Piton Layers - Soufrière, St Lucia",
  "by": "Jim Vajda",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Piton_Layers_-_Soufri%C3%A8re,_St_Lucia.jpg",
  "wide": true
 },
 "st-maarten": {
  "alt": "People on the sand beside turquoise water, Maho Beach, St. Maarten",
  "title": "Maho Beach (8245384046)",
  "by": "Jonathan Palombo",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Maho_Beach_(8245384046).jpg",
  "wide": true
 },
 "cuba": {
  "alt": "A turquoise classic car on a colourful street in Havana",
  "title": "Cuba Havana",
  "by": "Falkenpost",
  "lic": "CC0",
  "licurl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "page": "https://commons.wikimedia.org/wiki/File:Cuba_Havana.jpg",
  "wide": true
 },
 "barbados": {
  "alt": "Bright turquoise waves on a white beach in Barbados",
  "title": "Barbados beach (6735320631)",
  "by": "Berit from Redhill/Surrey, UK",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Barbados_beach_(6735320631).jpg",
  "wide": true
 },
 "jamaica": {
  "alt": "White sand and thatched shelters on a beach in Jamaica",
  "title": "P1220081-A view of the beach at Sandals, Negril (205033139)",
  "by": "Gail Frederick from New York State, USA",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:P1220081-A_view_of_the_beach_at_Sandals,_Negril_(205033139).jpg",
  "wide": true
 },
 "grenada": {
  "alt": "Grand Anse Beach from the air, Grenada",
  "title": "Caribs - panoramio (24)",
  "by": "Андрей Бобровский",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Caribs_-_panoramio_(24).jpg",
  "wide": true
 },
 "italy": {
  "alt": "Houses stacked on the cliffs of Positano, Italy",
  "title": "Positano (Italy) 03",
  "by": "Bernard Gagnon",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Positano_(Italy)_03.jpg",
  "wide": true
 },
 "indonesia": {
  "alt": "Stone stupas at Borobudur at sunrise, Indonesia",
  "title": "Borobudur Sunrise 2012-01-05",
  "by": "Justine Hong",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Borobudur_Sunrise_2012-01-05.jpg",
  "wide": true
 },
 "kenya": {
  "alt": "Elephants in front of Mount Kilimanjaro, Amboseli, Kenya",
  "title": "Elephants Kili 2",
  "by": "M. Disdero",
  "lic": "CC BY-SA 2.5",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.5",
  "page": "https://commons.wikimedia.org/wiki/File:Elephants_Kili_2.jpg",
  "wide": true
 },
 "portugal": {
  "alt": "The Ribeira riverfront in Porto, Portugal",
  "title": "Ribeira from Dom Luis I bridge (1)",
  "by": "Krzysztof Golik",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ribeira_from_Dom_Luis_I_bridge_(1).jpg",
  "wide": true
 },
 "curacao": {
  "alt": "Colourful waterfront houses in Willemstad, Curaçao",
  "title": "Willemstad (Curacao)",
  "by": "Celerik",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Willemstad_(Curacao).jpg",
  "wide": true
 },
 "aruba": {
  "alt": "A wind-bent tree on Eagle Beach, Aruba",
  "title": "Aruba Divi Tree",
  "by": "sbmeaper1",
  "lic": "CC0",
  "licurl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "page": "https://commons.wikimedia.org/wiki/File:Aruba_Divi_Tree.jpg",
  "wide": true
 },
 "antigua-and-barbuda": {
  "alt": "Yachts in English Harbour seen from above, Antigua",
  "title": "English Harbour - 55377625167",
  "by": "xiquinhosilva",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:English_Harbour_-_55377625167.jpg",
  "wide": true
 },
 "dominican-republic": {
  "alt": "Palm shade and sun loungers on Saona Island, Dominican Republic",
  "title": "Isla Saona - panoramio",
  "by": "A.Miskovsky",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Isla_Saona_-_panoramio.jpg",
  "wide": true
 },
 "haiti": {
  "alt": "The Citadelle Laferrière fortress on its mountaintop, Haiti",
  "title": "Citadelle Laferrière Aerial View",
  "by": "SPC Gibran Torres, United States Army",
  "lic": "Public domain",
  "licurl": "",
  "page": "https://commons.wikimedia.org/wiki/File:Citadelle_Laferri%C3%A8re_Aerial_View.jpg",
  "wide": true
 },
 "dominica": {
  "alt": "Sailing boats below green mountains near Roseau, Dominica",
  "title": "Dominica, Karibik - Roseau - Charlotteville - panoramio",
  "by": "giggel",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Dominica,_Karibik_-_Roseau_-_Charlotteville_-_panoramio.jpg",
  "wide": true
 },
 "japan": {
  "alt": "Kiyomizu-dera temple above red autumn leaves, Kyoto, Japan",
  "title": "Kiyomizu-dera, Kyoto, November 2016 -01",
  "by": "Martin Falbisoner",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Kiyomizu-dera,_Kyoto,_November_2016_-01.jpg",
  "wide": true
 },
 "peru": {
  "alt": "The stone terraces of Machu Picchu, Peru",
  "title": "Machu Picchu, Perú, 2015-07-30, DD 47",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Machu_Picchu,_Per%C3%BA,_2015-07-30,_DD_47.JPG",
  "wide": true
 },
 "st-kitts-and-nevis": {
  "alt": "Nevis Peak rising from the sea, St. Kitts and Nevis",
  "title": "Nevis Peak, Nevis - panoramio",
  "by": "David Broad",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Nevis_Peak,_Nevis_-_panoramio.jpg",
  "wide": true
 },
 "st-vincent-and-the-grenadines": {
  "alt": "The Tobago Cays from the air, St. Vincent and the Grenadines",
  "title": "TobagoCaysAerial",
  "by": "Igbgrant at English Wikipedia",
  "lic": "CC BY 2.5",
  "licurl": "https://creativecommons.org/licenses/by/2.5",
  "page": "https://commons.wikimedia.org/wiki/File:TobagoCaysAerial.jpg",
  "wide": true
 },
 "trinidad-and-tobago": {
  "alt": "The thatched jetty at Pigeon Point, Tobago",
  "title": "Pigeon Point jetty",
  "by": "Kp93",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Pigeon_Point_jetty.jpg",
  "wide": true
 },
 "thailand": {
  "alt": "Longtail boats lined up at Koh Poda, Krabi, Thailand",
  "title": "Koh Poda 13",
  "by": "kallerna",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Koh_Poda_13.jpg",
  "wide": true
 },
 "greece": {
  "alt": "White and gold houses above the sea in Oia, Santorini, Greece",
  "title": "Oia - afternoon view",
  "by": "Hardscarf",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Oia_-_afternoon_view.jpg",
  "wide": true
 },
 "south-africa": {
  "alt": "Noordhoek beach near Cape Town, South Africa",
  "title": "Playa Noordhoek, Sudáfrica, 2018-07-23, DD 126",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Playa_Noordhoek,_Sud%C3%A1frica,_2018-07-23,_DD_126.jpg",
  "wide": true
 },
 "france": {
  "alt": "Bir-Hakeim bridge over the Seine at dusk, Paris",
  "title": "Bir-Hakeim bridge, Paris 24 June 2021",
  "by": "Pierre Blaché from Paris, France",
  "lic": "CC0",
  "licurl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "page": "https://commons.wikimedia.org/wiki/File:Bir-Hakeim_bridge,_Paris_24_June_2021.jpg",
  "wide": true
 },
 "maldives": {
  "alt": "Overwater villas in a turquoise lagoon, Maldives",
  "title": "Maldivian seascape22",
  "by": "www.travellife.blog",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Maldivian_seascape22.jpg",
  "wide": true
 },
 "nepal": {
  "alt": "A dog in the snow below prayer flags at Annapurna Base Camp, Nepal",
  "title": "Annapurna 2018 2",
  "by": "Fpoylo",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Annapurna_2018_2.jpg",
  "wide": true
 },
 "spain": {
  "alt": "The Court of the Myrtles reflected in its pool, Alhambra, Granada",
  "title": "\"Ein Meisterwerk maurischer Kunst und Architektur\". 18",
  "by": "Holger Uwe Schmitt",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:%22Ein_Meisterwerk_maurischer_Kunst_und_Architektur%22._18.jpg",
  "wide": true
 },
 "the-bahamas": {
  "alt": "White sand and thatched umbrellas in Nassau, The Bahamas",
  "title": "Bahamas 1988 (159) New Providence Nassau (23718281755)",
  "by": "Rüdiger Stehn from Kiel, Deutschland",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bahamas_1988_(159)_New_Providence_Nassau_(23718281755).jpg",
  "wide": true
 },
 "morocco": {
  "alt": "The earthen village of Aït Benhaddou, Morocco",
  "title": "\"Hervorragendes Beispiel marokkanischer Lehmbauarchitektur\". 07",
  "by": "Holger Uwe Schmitt",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:%22Hervorragendes_Beispiel_marokkanischer_Lehmbauarchitektur%22._07.jpg",
  "wide": true
 },
 "egypt": {
  "alt": "The pyramids of Giza, Egypt",
  "title": "All Gizah Pyramids",
  "by": "Ricardo Liberato",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:All_Gizah_Pyramids.jpg",
  "wide": true
 },
 "colombia": {
  "alt": "Painted balconies on a street in Filandia, Colombia",
  "title": "Calle 7, Filandia 02",
  "by": "Bernard Gagnon",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Calle_7,_Filandia_02.jpg",
  "wide": true
 },
 "vietnam": {
  "alt": "Green rice terraces in Ha Giang, Vietnam",
  "title": "Ha Giang rizieres bis",
  "by": "Velvet",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ha_Giang_rizieres_bis.jpg",
  "wide": true
 },
 "united-states": {
  "alt": "Visitors at Mather Point, Grand Canyon, Arizona",
  "title": "0059 Grand Canyon Mather Point Improvements (5373762649)",
  "by": "Grand Canyon National Park",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:0059_Grand_Canyon_Mather_Point_Improvements_(5373762649).jpg",
  "wide": true
 },
 "australia": {
  "alt": "Sydney Opera House seen from the harbour, Australia",
  "title": "Sydney (AU), Opera House -- 2019 -- 2130",
  "by": "Dietmar Rabich",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sydney_(AU),_Opera_House_--_2019_--_2130.jpg",
  "wide": true
 },
 "new-zealand": {
  "alt": "A red boat on still water among the mountains near Milford Sound, New Zealand",
  "title": "Boat to Milford Sound - 2013.04 - panoramio",
  "by": "rheins",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Boat_to_Milford_Sound_-_2013.04_-_panoramio.jpg",
  "wide": true
 },
 "canada": {
  "alt": "Moraine Lake below the Valley of the Ten Peaks, Canada",
  "title": "Morainelake",
  "by": "Saupra1984",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Morainelake.JPG",
  "wide": true
 },
 "united-kingdom": {
  "alt": "Tower Bridge and The Shard over the Thames, London",
  "title": "The Shard Tower Bridge from Pool of London River Thames London England",
  "by": "Acabashi",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:The_Shard_Tower_Bridge_from_Pool_of_London_River_Thames_London_England.jpg",
  "wide": true
 },
 "india": {
  "alt": "The Taj Mahal and its reflecting pool, Agra, India",
  "title": "Taj Mahal (16335027000)",
  "by": "Sylvain Kalache from San Francisco, USA",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Taj_Mahal_(16335027000).jpg",
  "wide": true
 },
 "iceland": {
  "alt": "Seljalandsfoss waterfall and green hills, Iceland",
  "title": "+60 Meter hoch ist der Wasservorhang des Seljalandsfoss. 21",
  "by": "Holger Uwe Schmitt",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:%2B60_Meter_hoch_ist_der_Wasservorhang_des_Seljalandsfoss._21.jpg",
  "wide": true
 },
 "south-korea": {
  "alt": "Gyeongbokgung palace below the mountains in Seoul, South Korea",
  "title": "Fullsizeoutput B (211939513)",
  "by": "Phil Łaszkowicz",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Fullsizeoutput_B_(211939513).jpeg",
  "wide": true
 },
 "turkey": {
  "alt": "Hot air balloons over the plains of Cappadocia, Turkey",
  "title": "Aerial view of Cappadocia from hot air balloon 04",
  "by": "Netha Hussain",
  "lic": "CC0",
  "licurl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "page": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Cappadocia_from_hot_air_balloon_04.jpg",
  "wide": true
 },
 "united-arab-emirates": {
  "alt": "The Burj Al Arab behind the waterways of Madinat Jumeirah, Dubai",
  "title": "Madinat Jumeirah-Dubai3286",
  "by": "Diego Delso",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Madinat_Jumeirah-Dubai3286.JPG",
  "wide": true
 },
 "argentina": {
  "alt": "Blue ice of the Perito Moreno Glacier below snowy peaks, Argentina",
  "title": "A quick visit to Perito Moreno Glacier - (25161001526)",
  "by": "Murray Foubister",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:A_quick_visit_to_Perito_Moreno_Glacier_-_(25161001526).jpg",
  "wide": true
 },
 "costa-rica": {
  "alt": "Arenal Volcano above the rainforest, Costa Rica",
  "title": "Arenal Volcano 02",
  "by": "Bernard Gagnon",
  "lic": "CC0",
  "licurl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  "page": "https://commons.wikimedia.org/wiki/File:Arenal_Volcano_02.jpg",
  "wide": true
 },
 "croatia": {
  "alt": "Red roofs and the sea from the city walls of Dubrovnik, Croatia",
  "title": "29.12.16 Dubrovnik Old City Walls 103 (31814405502)",
  "by": "donald judge",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:29.12.16_Dubrovnik_Old_City_Walls_103_(31814405502).jpg",
  "wide": true
 },
 "mexico": {
  "alt": "Maya ruins above the Caribbean Sea at Tulum, Mexico",
  "title": "2023 - Tulum - 026",
  "by": "Oleg Yunakov",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:2023_-_Tulum_-_026.jpg",
  "wide": true
 },
 "brazil": {
  "alt": "Corcovado, Sugarloaf Mountain and the bay of Rio de Janeiro, Brazil",
  "title": "20170825 Blick auf den Corcovado und den Pão de Açúcar",
  "by": "Matthias Bethke",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:20170825_Blick_auf_den_Corcovado_und_den_P%C3%A3o_de_A%C3%A7%C3%BAcar.jpg",
  "wide": true
 }
};
const HEROES=["st-lucia", "greece", "maldives", "peru"];
