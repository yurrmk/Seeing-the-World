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
 },
 "algeria": {
  "alt": "White city buildings beside a harbour, Algeria",
  "title": "78A3230",
  "by": "Firaspict",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:78A3230.jpg",
  "wide": true
 },
 "angola": {
  "alt": "The bayfront promenade and towers of Luanda, Angola",
  "title": "Baia de Luanda",
  "by": "vanessa lollipop",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Baia_de_Luanda.jpg",
  "wide": true
 },
 "benin": {
  "alt": "Stilt houses on the lake at Ganvié, Benin",
  "title": "Ganvie, Lake Village, Lake Nokoué, Benin 03",
  "by": "Asabiyya",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ganvie,_Lake_Village,_Lake_Nokou%C3%A9,_Benin_03.jpg",
  "wide": true
 },
 "botswana": {
  "alt": "A tree in silhouette as the sun sets behind it, Botswana",
  "title": "Salida de sol, delta del Okavango, Botsuana, 2018-08-01, DD 21",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Salida_de_sol,_delta_del_Okavango,_Botsuana,_2018-08-01,_DD_21.jpg",
  "wide": true
 },
 "burkina-faso": {
  "alt": "Rock spires at Sindou Peaks, Burkina Faso",
  "title": "Pic de sindou",
  "by": "Wegmann",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Pic_de_sindou.JPG",
  "wide": true
 },
 "burundi": {
  "alt": "Boat on Lake Tanganyika with hills behind Bujumbura, Burundi",
  "title": "Bujumbura & Lake Tanganyika",
  "by": "Andreas31",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bujumbura_%26_Lake_Tanganyika.JPG",
  "wide": true
 },
 "cape-verde": {
  "alt": "A long sandy beach and headland at Praia, Cape Verde",
  "title": "Praia coast Cape Verde",
  "by": "Cayambe",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Praia_coast_Cape_Verde.jpg",
  "wide": true
 },
 "cameroon": {
  "alt": "The Lobé Falls from the air, Cameroon",
  "title": "Chutes de la Lobé 1",
  "by": "Emerymakini",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Chutes_de_la_Lob%C3%A9_1.jpg",
  "wide": true
 },
 "chad": {
  "alt": "Camels resting in a sandstone canyon in the Ennedi, Chad",
  "title": "Camels in the Labyrinthe (Maze) sandstone area of the Ennedi, Chad (42405451704)",
  "by": "Valerian Guillot",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Camels_in_the_Labyrinthe_(Maze)_sandstone_area_of_the_Ennedi,_Chad_(42405451704).jpg",
  "wide": true
 },
 "republic-of-the-congo": {
  "alt": "Sunset over the Congo River, Republic of the Congo",
  "title": "Sunrise on the Congo River - 2",
  "by": "Bsm15",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sunrise_on_the_Congo_River_-_2.JPG",
  "wide": true
 },
 "democratic-republic-of-the-congo": {
  "alt": "Rooftops of a lakeside city on Lake Kivu, Democratic Republic of the Congo",
  "title": "Img Lake Kivu100222 2",
  "by": "Tyron Amanpour",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Img_Lake_Kivu100222_2.jpg",
  "wide": true
 },
 "ivory-coast": {
  "alt": "The lights of Abidjan at night, Côte d'Ivoire",
  "title": "Abidjan depuis le Liva Novotel",
  "by": "Edison McCullen",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Abidjan_depuis_le_Liva_Novotel.jpg",
  "wide": true
 },
 "djibouti": {
  "alt": "Limestone chimneys at Lake Abbe at sunset, Djibouti",
  "title": "Lac Abbe-02",
  "by": "Rolf Cosar",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Lac_Abbe-02.JPG",
  "wide": true
 },
 "equatorial-guinea": {
  "alt": "A park with palm trees in Malabo, Equatorial Guinea",
  "title": "Malabo2015 (15890406064)",
  "by": "Ben Sutherland",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Malabo2015_(15890406064).jpg",
  "wide": true
 },
 "eritrea": {
  "alt": "A domed building in Massawa in evening light, Eritrea",
  "title": "Massawa, Eritrea. - panoramio",
  "by": "Michael Walsh",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Massawa,_Eritrea._-_panoramio.jpg",
  "wide": true
 },
 "eswatini": {
  "alt": "Green plains below hills at Mantenga, Eswatini",
  "title": "Mantenga nature reserve (37097743884)",
  "by": "Jean-Marc Astesana",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Mantenga_nature_reserve_(37097743884).jpg",
  "wide": true
 },
 "ethiopia": {
  "alt": "The rock-cut Church of Saint George in Lalibela, Ethiopia",
  "title": "Biet Gyiorgis Church, Lalibela (10065935595)",
  "by": "Rod Waddington",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Biet_Gyiorgis_Church,_Lalibela_(10065935595).jpg",
  "wide": true
 },
 "gabon": {
  "alt": "Green savanna and forest seen from above, Gabon",
  "title": "Plaine aux images Nyonié GABON",
  "by": "VIGNA christian",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Plaine_aux_images_Nyoni%C3%A9_GABON.jpg",
  "wide": true
 },
 "the-gambia": {
  "alt": "A wide sandy beach on the Atlantic, The Gambia",
  "title": "A day at the beach (The Gambia) (23201444183)",
  "by": "Tjeerd Wiersma",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:A_day_at_the_beach_(The_Gambia)_(23201444183).jpg",
  "wide": true
 },
 "ghana": {
  "alt": "Cape Coast Castle above the rocks, Ghana",
  "title": "A daytime view of Cape Coast Castle",
  "by": "Kwameghana(Bright Kwame Ayisi)",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:A_daytime_view_of_Cape_Coast_Castle.jpg",
  "wide": true
 },
 "guinea": {
  "alt": "A cliff in the Fouta Djallon highlands, Guinea",
  "title": "Dame de Maali, Mount Loura",
  "by": "Hcaudill",
  "lic": "CC BY 2.5",
  "licurl": "https://creativecommons.org/licenses/by/2.5",
  "page": "https://commons.wikimedia.org/wiki/File:Dame_de_Maali,_Mount_Loura.jpg",
  "wide": true
 },
 "guinea-bissau": {
  "alt": "A still lagoon framed by trees, Guinea-Bissau",
  "title": "Lagoa com hipopótamos 03 (cropped)",
  "by": "Joehawkins",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Lagoa_com_hipop%C3%B3tamos_03_(cropped).jpg",
  "wide": true
 },
 "lesotho": {
  "alt": "Bright green highlands under a blue sky, Lesotho",
  "title": "On the way to Semonkong - panoramio",
  "by": "Graham Maclachlan",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:On_the_way_to_Semonkong_-_panoramio.jpg",
  "wide": true
 },
 "liberia": {
  "alt": "A quiet beach lined with palm trees, Liberia",
  "title": "Beach - panoramio (67)",
  "by": "blk24ga",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Beach_-_panoramio_(67).jpg",
  "wide": true
 },
 "libya": {
  "alt": "The Arch of Septimius Severus at Leptis Magna, Libya",
  "title": "Arch of Septimius Severus, Leptis Magna12",
  "by": "NH53",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Arch_of_Septimius_Severus,_Leptis_Magna12.jpg",
  "wide": true
 },
 "madagascar": {
  "alt": "The Avenue of the Baobabs in soft light, Madagascar",
  "title": "Sunset on Baobabs (38598813956)",
  "by": "Rod Waddington",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sunset_on_Baobabs_(38598813956).jpg",
  "wide": true
 },
 "malawi": {
  "alt": "A tree over the shore of Lake Malawi",
  "title": "Lake Malawi (6524740085)",
  "by": "Christiane Birr",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Lake_Malawi_(6524740085).jpg",
  "wide": true
 },
 "mali": {
  "alt": "The Great Mosque of Djenné, Mali",
  "title": "Djenne great mud mosque",
  "by": "Ruud Zwart",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Djenne_great_mud_mosque.jpg",
  "wide": true
 },
 "mauritania": {
  "alt": "Palm trees among sand dunes at Chinguetti, Mauritania",
  "title": "Chinguetti,Versandung",
  "by": "Bertramz",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Chinguetti,Versandung.jpg",
  "wide": true
 },
 "mauritius": {
  "alt": "White sand with Le Morne mountain behind, Mauritius",
  "title": "Spiaggia di Flic en Flac - Mauritius",
  "by": "Raffaele pagani",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Spiaggia_di_Flic_en_Flac_-_Mauritius.jpg",
  "wide": true
 },
 "mozambique": {
  "alt": "A red dhow on the sand at Vilanculos, Mozambique",
  "title": "Vilanculos, Mozambique19",
  "by": "flowcomm",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Vilanculos,_Mozambique19.jpg",
  "wide": true
 },
 "namibia": {
  "alt": "A dead tree and red dunes at Deadvlei, Namibia",
  "title": "Dead Vlei, Sossusvlei, Namibia, 2018-08-06, DD 086",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Dead_Vlei,_Sossusvlei,_Namibia,_2018-08-06,_DD_086.jpg",
  "wide": true
 },
 "niger": {
  "alt": "Mud-brick rooftops and the mosque tower of Agadez, Niger",
  "title": "Niger, Agadez (28), grand mosque, old city",
  "by": "Vincent van Zeijst",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Niger,_Agadez_(28),_grand_mosque,_old_city.jpg",
  "wide": true
 },
 "nigeria": {
  "alt": "Granite rocks above the rooftops of Abeokuta, Nigeria",
  "title": "Aerial view of Abeokuta from Olumo rock",
  "by": "Agbebiyi Adekunle (Tadek Photography)",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Aerial_view_of_Abeokuta_from_Olumo_rock.jpg",
  "wide": true
 },
 "rwanda": {
  "alt": "Boats and green hills on Lake Kivu, Rwanda",
  "title": "Q-1 lake kivu Gisenyi",
  "by": "Bintu utuje",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Q-1_lake_kivu_Gisenyi.jpg",
  "wide": true
 },
 "sao-tome-and-principe": {
  "alt": "A pale beach and green hills on the coast of São Tomé, São Tomé and Príncipe",
  "title": "Côte nord-est de l'île de São Tomé (24)",
  "by": "Ji-Elle",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:C%C3%B4te_nord-est_de_l%27%C3%AEle_de_S%C3%A3o_Tom%C3%A9_(24).jpg",
  "wide": true
 },
 "senegal": {
  "alt": "A flower-lined lane on Gorée Island, Senegal",
  "title": "Goree Island - Christian Church",
  "by": "Moumenmehdi",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Goree_Island_-_Christian_Church.jpg",
  "wide": true
 },
 "seychelles": {
  "alt": "Granite boulders and palms at Anse Source d'Argent, Seychelles",
  "title": "Anse Source d'Argent - panoramio",
  "by": "Daria",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Anse_Source_d%27Argent_-_panoramio.jpg",
  "wide": true
 },
 "sierra-leone": {
  "alt": "A white beach below forested hills, Sierra Leone",
  "title": "Flickr - stringer bel - River No. 2 Village Beach, Sierra Leone (3)",
  "by": "Annabel Symington",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Flickr_-_stringer_bel_-_River_No._2_Village_Beach,_Sierra_Leone_(3).jpg",
  "wide": true
 },
 "somalia": {
  "alt": "The seafront of Berbera from the air, Somalia",
  "title": "Berbera seaside",
  "by": "Seepsimon",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Berbera_seaside.jpg",
  "wide": true
 },
 "south-sudan": {
  "alt": "A herd of cattle in golden dust, South Sudan",
  "title": "Ganado, Imehejek, Sudán del Sur, 2024-01-21, DD 10",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ganado,_Imehejek,_Sud%C3%A1n_del_Sur,_2024-01-21,_DD_10.jpg",
  "wide": true
 },
 "sudan": {
  "alt": "The pyramids of Meroë in the sand, Sudan",
  "title": "Archaeological Sites of the Island of Meroe-114975",
  "by": "Ron Van Oers",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Archaeological_Sites_of_the_Island_of_Meroe-114975.jpg",
  "wide": true
 },
 "tanzania": {
  "alt": "Boats on calm water off Dar es Salaam, Tanzania",
  "title": "Boats Sea North Fumba Town Zanzibar Oct26 A7CR 14322",
  "by": "Timothy A. Gonsalves",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Boats_Sea_North_Fumba_Town_Zanzibar_Oct26_A7CR_14322.jpg",
  "wide": true
 },
 "togo": {
  "alt": "A traditional clay tower house in Koutammakou, Togo",
  "title": "Alyssa K. Barry Koutammakou,Togo",
  "by": "Kalyss",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Alyssa_K._Barry_Koutammakou,Togo.jpg",
  "wide": true
 },
 "tunisia": {
  "alt": "The Roman amphitheatre at El Djem, Tunisia",
  "title": "Amphitheater el djem20260719 1",
  "by": "Z thomas",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Amphitheater_el_djem20260719_1.jpg",
  "wide": true
 },
 "uganda": {
  "alt": "A boat among reeds on Lake Bunyonyi, Uganda",
  "title": "Boat in Lake Bunyony",
  "by": "Jens Klinzing",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Boat_in_Lake_Bunyony.JPG",
  "wide": true
 },
 "zambia": {
  "alt": "Victoria Falls with a rainbow, Zambia",
  "title": "1 Victoria Falls",
  "by": "PLBechly",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:1_Victoria_Falls.jpg",
  "wide": true
 },
 "zimbabwe": {
  "alt": "Victoria Falls from the air, Zimbabwe",
  "title": "Cataratas Victoria, Zambia-Zimbabue, 2018-07-27, DD 05",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Cataratas_Victoria,_Zambia-Zimbabue,_2018-07-27,_DD_05.jpg",
  "wide": true
 },
 "reunion": {
  "alt": "The green gorge of Trou de Fer, Réunion",
  "title": "Trou de fer PN Réunion",
  "by": "Samuel Busson",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Trou_de_fer_PN_R%C3%A9union.jpg",
  "wide": true
 },
 "mayotte": {
  "alt": "A small rocky island and clear water, Mayotte",
  "title": "Ilot Bambo",
  "by": "Frédéric Ducarme",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ilot_Bambo.jpg",
  "wide": true
 },
 "st-helena": {
  "alt": "Jamestown in its narrow valley, St. Helena",
  "title": "View of central Jamestown from the top of Jacob's Ladder",
  "by": "Kevstan",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:View_of_central_Jamestown_from_the_top_of_Jacob%27s_Ladder.jpg",
  "wide": true
 },
 "western-sahara": {
  "alt": "Sand dunes around a lagoon near Dakhla, Western Sahara",
  "title": "Dunes blanches dakhla",
  "by": "Houssain tork",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Dunes_blanches_dakhla.jpg",
  "wide": true
 },
 "central-african-republic": {
  "alt": "Morning mist on the Sangha River, Central African Republic",
  "title": "Morning mist over the Sangha River near Bayanga",
  "by": "JosepMGracia",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Morning_mist_over_the_Sangha_River_near_Bayanga.jpg",
  "wide": true
 },
 "comoros": {
  "alt": "Turquoise waves on a palm-lined beach, Comoros",
  "title": "Comoros beach",
  "by": "Jonathan Gill",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Comoros_beach.jpg",
  "wide": true
 },
 "afghanistan": {
  "alt": "Two women walking below the cliffs of Bamiyan, Afghanistan",
  "title": "Flickr - DVIDSHUB - Giant standing Buddhas of Bamiyan still cast shadows (Image 2 of 8)",
  "by": "Sgt. Ken Scar",
  "lic": "Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Flickr_-_DVIDSHUB_-_Giant_standing_Buddhas_of_Bamiyan_still_cast_shadows_(Image_2_of_8).jpg",
  "wide": true
 },
 "bangladesh": {
  "alt": "The red-brick Sixty Dome Mosque in Bagerhat, Bangladesh",
  "title": "Front View of Sixty Dome Mosque",
  "by": "MdAHabib",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Front_View_of_Sixty_Dome_Mosque.jpg",
  "wide": true
 },
 "bhutan": {
  "alt": "The Tiger's Nest monastery on its cliff, Bhutan",
  "title": "Paro Taktsang, Taktsang Palphug Monastery, Tiger's Nest -views from the trekking path- during LGFC - Bhutan 2019 (168)",
  "by": "Vinayaraj",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Paro_Taktsang,_Taktsang_Palphug_Monastery,_Tiger%27s_Nest_-views_from_the_trekking_path-_during_LGFC_-_Bhutan_2019_(168).jpg",
  "wide": true
 },
 "brunei": {
  "alt": "A mosque and stilt houses across the water in Bandar Seri Begawan, Brunei",
  "title": "View from the Waterfront Bandar Seri Begawan, Brunei 06",
  "by": "Yu Chu Chin",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:View_from_the_Waterfront_Bandar_Seri_Begawan,_Brunei_06.jpg",
  "wide": true
 },
 "cambodia": {
  "alt": "Angkor Wat reflected in a pond at sunrise, Cambodia",
  "title": "A few reminder shots of the magical colours at Angkor Wat just prior to sunrise (50232670541)",
  "by": "shankar s",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:A_few_reminder_shots_of_the_magical_colours_at_Angkor_Wat_just_prior_to_sunrise_(50232670541).jpg",
  "wide": true
 },
 "china": {
  "alt": "The Great Wall crossing green hills, China",
  "title": "20090529 Great Wall 8216",
  "by": "Jakub Hałun",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:20090529_Great_Wall_8216.jpg",
  "wide": true
 },
 "timor-leste": {
  "alt": "The Cristo Rei statue on its hill near Dili, Timor-Leste",
  "title": "Cristo Rei Dili Timor Leste 2",
  "by": "Philip Nalangan",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Cristo_Rei_Dili_Timor_Leste_2.jpg",
  "wide": true
 },
 "kazakhstan": {
  "alt": "The red rock walls of Charyn Canyon, Kazakhstan",
  "title": "020251009 Charyn Canyon",
  "by": "Marsilar",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:020251009_Charyn_Canyon.jpg",
  "wide": true
 },
 "kyrgyzstan": {
  "alt": "Ala-Kul lake below snowy peaks, Kyrgyzstan",
  "title": "Ala-Kul lake",
  "by": "Ekrem Canli",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ala-Kul_lake.jpg",
  "wide": true
 },
 "laos": {
  "alt": "Karst peaks and fields near Vang Vieng, Laos",
  "title": "Karst peaks and green paddy fields under a stormy sky, South view from Mount Nam Xay, Vang Vieng, Laos",
  "by": "Basile Morin",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Karst_peaks_and_green_paddy_fields_under_a_stormy_sky,_South_view_from_Mount_Nam_Xay,_Vang_Vieng,_Laos.jpg",
  "wide": true
 },
 "malaysia": {
  "alt": "The state assembly building by the river in Kuching, Malaysia",
  "title": "Kuching Sarawak Dewan-Undangan-Negeri-Sarawak-01",
  "by": "CEphoto, Uwe Aranas",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Kuching_Sarawak_Dewan-Undangan-Negeri-Sarawak-01.jpg",
  "wide": true
 },
 "mongolia": {
  "alt": "An empty road towards mountains, Mongolia",
  "title": "Road in Mongolia aimak Bayan Ulgiy 02",
  "by": "Alexandr frolov",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Road_in_Mongolia_aimak_Bayan_Ulgiy_02.jpg",
  "wide": true
 },
 "myanmar": {
  "alt": "A fisher balancing on a boat on Inle Lake, Myanmar",
  "title": "20160805 - Inle Lake, Myanmar - 8453 DxO",
  "by": "Jakub Hałun",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:20160805_-_Inle_Lake,_Myanmar_-_8453_DxO.jpg",
  "wide": true
 },
 "north-korea": {
  "alt": "The Juche Tower across the river in Pyongyang, North Korea",
  "title": "Juche Tower (7399212056)",
  "by": "李卓霖",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Juche_Tower_(7399212056).jpg",
  "wide": true
 },
 "pakistan": {
  "alt": "Snowy mountains reflected in Lake Saiful Muluk, Pakistan",
  "title": "Lake SaifulMalook",
  "by": "Muzaffar Bukhari",
  "lic": "Free Art License 1.3",
  "licurl": "https://artlibre.org/licence/lal/en/",
  "page": "https://commons.wikimedia.org/wiki/File:Lake_SaifulMalook.jpeg",
  "wide": true
 },
 "philippines": {
  "alt": "Dark limestone cliffs above a small beach in Palawan, Philippines",
  "title": "Amazing rock formations on Tapuitan island - panoramio",
  "by": "Tuderna",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Amazing_rock_formations_on_Tapuitan_island_-_panoramio.jpg",
  "wide": true
 },
 "singapore": {
  "alt": "Marina Bay Sands and the waterfront at dusk, Singapore",
  "title": "Marina Bay Sands and illuminated polyhedral building Louis Vuitton over the water at blue hour with pink clouds in Singapore",
  "by": "Basile Morin",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Marina_Bay_Sands_and_illuminated_polyhedral_building_Louis_Vuitton_over_the_water_at_blue_hour_with_pink_clouds_in_Singapore.jpg",
  "wide": true
 },
 "sri-lanka": {
  "alt": "The Temple of the Tooth in Kandy, Sri Lanka",
  "title": "SL Kandy asv2020-01 img34 Sacred Tooth Temple",
  "by": "A.Savin, Wikipedia",
  "lic": "Free Art License 1.3",
  "licurl": "https://artlibre.org/licence/lal/en/",
  "page": "https://commons.wikimedia.org/wiki/File:SL_Kandy_asv2020-01_img34_Sacred_Tooth_Temple.jpg",
  "wide": true
 },
 "tajikistan": {
  "alt": "A small lake in the Fann Mountains, Tajikistan",
  "title": "Cow drinking at Fann Mountains",
  "by": "Adam Harangozó",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Cow_drinking_at_Fann_Mountains.jpg",
  "wide": true
 },
 "turkmenistan": {
  "alt": "The striped cliffs of Yangykala Canyon, Turkmenistan",
  "title": "Turkmenistan - Yangykala Canyon",
  "by": "Kalpak Travel",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Turkmenistan_-_Yangykala_Canyon.jpg",
  "wide": true
 },
 "uzbekistan": {
  "alt": "The rooftops, minaret and domes of Bukhara at sunset, Uzbekistan",
  "title": "Sunset Bukhara from Emirs Ark (3914419935)",
  "by": "Peretz Partensky",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sunset_Bukhara_from_Emirs_Ark_(3914419935).jpg",
  "wide": true
 },
 "taiwan": {
  "alt": "The red Chihkan Tower in Tainan, Taiwan",
  "title": "Tainan Taiwan Fort-Provintia-01",
  "by": "CEphoto, Uwe Aranas",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Tainan_Taiwan_Fort-Provintia-01.jpg",
  "wide": true
 },
 "hong-kong": {
  "alt": "Hong Kong's towers from Victoria Peak at night",
  "title": "Hong Kong Night Skyline",
  "by": "Base64, retouched by CarolSpears",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Hong_Kong_Night_Skyline.jpg",
  "wide": true
 },
 "macau": {
  "alt": "Macau's lights across Nam Van Lake",
  "title": "Lago Nam Van, Macao, 2013-08-08, DD 04",
  "by": "Diego Delso",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Lago_Nam_Van,_Macao,_2013-08-08,_DD_04.jpg",
  "wide": true
 },
 "bahrain": {
  "alt": "The walls of the Bahrain Fort",
  "title": "Qal'at al-Bahrain, Karbabad, Baréin, 2024-08-18, DD 68",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Qal%27at_al-Bahrain,_Karbabad,_Bar%C3%A9in,_2024-08-18,_DD_68.jpg",
  "wide": true
 },
 "iran": {
  "alt": "The great arch of the Shah Mosque in Isfahan, Iran",
  "title": "2017-09-5 Iran, Esfahan, Shah Mosque",
  "by": "Laurens R. Krol",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:2017-09-5_Iran,_Esfahan,_Shah_Mosque.jpg",
  "wide": true
 },
 "iraq": {
  "alt": "The spiral minaret of Samarra, Iraq",
  "title": "001124-MalwiyaMosque-Samerra-IMG 7824-2",
  "by": "Safa.daneshvar",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:001124-MalwiyaMosque-Samerra-IMG_7824-2.jpg",
  "wide": true
 },
 "israel": {
  "alt": "Old City walls and the Tower of David in Jerusalem, Israel",
  "title": "Old City Walls and Tower of David in Jerusalem (2019) 03",
  "by": "Pudelek",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Old_City_Walls_and_Tower_of_David_in_Jerusalem_(2019)_03.jpg",
  "wide": true
 },
 "jordan": {
  "alt": "The Treasury at Petra, Jordan",
  "title": "Petra District, Jordan - panoramio (81)",
  "by": "Adeeb Atwan",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Petra_District,_Jordan_-_panoramio_(81).jpg",
  "wide": true
 },
 "kuwait": {
  "alt": "The beach and Kuwait Towers",
  "title": "Playa Dasman, ciudad de Kuwait, Kuwait, 2024-08-12, DD 03",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Playa_Dasman,_ciudad_de_Kuwait,_Kuwait,_2024-08-12,_DD_03.jpg",
  "wide": true
 },
 "lebanon": {
  "alt": "The Sea Castle at Sidon, Lebanon",
  "title": "Sidon Sea Castle, Mediterranean Sea, Sidon, Lebanon",
  "by": "Vyacheslav Argenberg",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sidon_Sea_Castle,_Mediterranean_Sea,_Sidon,_Lebanon.jpg",
  "wide": true
 },
 "oman": {
  "alt": "A fort above the harbour in Muscat, Oman",
  "title": "Fuerte de Al Jalali, Mascate, Omán, 2024-08-14, DD 35",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Fuerte_de_Al_Jalali,_Mascate,_Om%C3%A1n,_2024-08-14,_DD_35.jpg",
  "wide": true
 },
 "palestine": {
  "alt": "The desert monastery of Mar Saba on its cliff, Palestine",
  "title": "2018-10-01 The Holy Lavra of Saint Sabbas known in Syriac as Mar Saba",
  "by": "Hanna Vaknin",
  "lic": "CC0 1.0",
  "licurl": "https://creativecommons.org/publicdomain/zero/1.0",
  "page": "https://commons.wikimedia.org/wiki/File:2018-10-01_The_Holy_Lavra_of_Saint_Sabbas_known_in_Syriac_as_Mar_Saba.jpg",
  "wide": true
 },
 "qatar": {
  "alt": "Bright umbrellas above a lane in Souq Waqif, Doha, Qatar",
  "title": "Souq Waqif, Doha, Catar, 2013-08-05, DD 09",
  "by": "Diego Delso",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Souq_Waqif,_Doha,_Catar,_2013-08-05,_DD_09.JPG",
  "wide": true
 },
 "saudi-arabia": {
  "alt": "A rock-cut tomb at Hegra, near AlUla, Saudi Arabia",
  "title": "Mada'in Saleh 2017",
  "by": "Ahmad AlHasanat",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Mada%27in_Saleh_2017.jpg",
  "wide": true
 },
 "syria": {
  "alt": "The courtyard of the Umayyad Mosque in Damascus, Syria",
  "title": "Damascus view from east side of courtyard of Umayyad Mosque 8046",
  "by": "Dosseman",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Damascus_view_from_east_side_of_courtyard_of_Umayyad_Mosque_8046.jpg",
  "wide": true
 },
 "yemen": {
  "alt": "Dragon blood trees on Socotra, Yemen",
  "title": "Farmhouse, Socotra Island (51896807656)",
  "by": "Rod Waddington",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Farmhouse,_Socotra_Island_(51896807656).jpg",
  "wide": true
 },
 "albania": {
  "alt": "The ruins of Butrint among trees, Albania",
  "title": "2011 Butrint 02 Agora",
  "by": "Marcin Konsek",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:2011_Butrint_02_Agora.jpg",
  "wide": true
 },
 "andorra": {
  "alt": "The stone houses of Ordino from above, Andorra",
  "title": "Ordino. Andorra 24",
  "by": "Luis Miguel Bugallo Sánchez (Lmbuga)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ordino._Andorra_24.jpg",
  "wide": true
 },
 "armenia": {
  "alt": "Yerevan with Mount Ararat behind it, Armenia",
  "title": "Mount Ararat and the Yerevan skyline",
  "by": "Սէրուժ Ուրիշեան (Serouj Ourishian)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Mount_Ararat_and_the_Yerevan_skyline.jpg",
  "wide": true
 },
 "austria": {
  "alt": "The lakeside village of Hallstatt in mist, Austria",
  "title": "Hallstatt 2021",
  "by": "Marco Almbauer",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Hallstatt_2021.jpg",
  "wide": true
 },
 "azerbaijan": {
  "alt": "Baku and the Caspian Sea from the funicular, Azerbaijan",
  "title": "Vista de Baku, Azerbaiyán, 2016-09-26, DD 138",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Vista_de_Baku,_Azerbaiy%C3%A1n,_2016-09-26,_DD_138.jpg",
  "wide": true
 },
 "belarus": {
  "alt": "Mir Castle in the snow, Belarus",
  "title": "030-002 Мир, 20-11-2004",
  "by": "Globustut",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:030-002_%D0%9C%D0%B8%D1%80,_20-11-2004.jpg",
  "wide": true
 },
 "belgium": {
  "alt": "The towers of Ghent at dusk, Belgium",
  "title": "1007 Graslei, Clock tower of the Post Office, Church of Saint-Nicolas in Ghent and Belfry of Ghent Photo by Giles Laurent",
  "by": "Giles Laurent",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:1007_Graslei,_Clock_tower_of_the_Post_Office,_Church_of_Saint-Nicolas_in_Ghent_and_Belfry_of_Ghent_Photo_by_Giles_Laurent.jpg",
  "wide": true
 },
 "bosnia-and-herzegovina": {
  "alt": "The old bridge and river in Mostar, Bosnia and Herzegovina",
  "title": "Mostar Old Town Panorama 2007",
  "by": "Ramirez",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Mostar_Old_Town_Panorama_2007.jpg",
  "wide": true
 },
 "bulgaria": {
  "alt": "Stone columns at Pobiti Kamani near Varna, Bulgaria",
  "title": "Bosque de Piedra, provincia de Varna, Bulgaria, 2016-05-27, DD 73",
  "by": "Diego Delso",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bosque_de_Piedra,_provincia_de_Varna,_Bulgaria,_2016-05-27,_DD_73.jpg",
  "wide": true
 },
 "cyprus": {
  "alt": "The Edro III shipwreck near Paphos at dusk, Cyprus",
  "title": "Edro III Shipwreck LE",
  "by": "Anton Zelenov",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Edro_III_Shipwreck_LE.jpg",
  "wide": true
 },
 "czechia": {
  "alt": "The white towers of Hluboká Castle, Czechia",
  "title": "Hluboka Castle during sunset",
  "by": "Michal Klajban",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Hluboka_Castle_during_sunset.jpg",
  "wide": true
 },
 "denmark": {
  "alt": "Boats and bright houses along Nyhavn, Copenhagen, Denmark",
  "title": "Copenhague",
  "by": "Philippe Salgarolo",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Copenhague.jpg",
  "wide": true
 },
 "estonia": {
  "alt": "The Viru Gate towers in Tallinn's old town, Estonia",
  "title": "Tallinn (49905469737)",
  "by": "Jorge Franganillo",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Tallinn_(49905469737).jpg",
  "wide": true
 },
 "finland": {
  "alt": "A forested island on a calm lake, Finland",
  "title": "Isojärvi panorama 3",
  "by": "kallerna",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Isoj%C3%A4rvi_panorama_3.jpg",
  "wide": true
 },
 "georgia": {
  "alt": "Jvari Monastery on its hill, Georgia",
  "title": "Georgia Jvari monastery IMG 9345 2070",
  "by": "Alexxx1979",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Georgia_Jvari_monastery_IMG_9345_2070.jpg",
  "wide": true
 },
 "germany": {
  "alt": "Neuschwanstein Castle above forest and plain, Germany",
  "title": "Castillos de Schwangau 13",
  "by": "Álvaro de la Paz Franco",
  "lic": "CC0 1.0",
  "licurl": "https://creativecommons.org/publicdomain/zero/1.0",
  "page": "https://commons.wikimedia.org/wiki/File:Castillos_de_Schwangau_13.jpg",
  "wide": true
 },
 "hungary": {
  "alt": "The Hungarian Parliament lit up on the Danube, Hungary",
  "title": "HUN-2015-Budapest-Hungarian Parliament (Budapest) 2015-02",
  "by": "Godot13",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:HUN-2015-Budapest-Hungarian_Parliament_(Budapest)_2015-02.jpg",
  "wide": true
 },
 "ireland": {
  "alt": "A lighthouse on green cliffs near Dingle, Ireland",
  "title": "2019-07-20-Dingle Lighthouse-0673",
  "by": "Superbass",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:2019-07-20-Dingle_Lighthouse-0673.jpg",
  "wide": true
 },
 "kosovo": {
  "alt": "Visoki Dečani Monastery, Kosovo",
  "title": "Manastir Visoki Dečani (Манастир Високи Дечани) - by Pudelek.",
  "by": "Pudelek (Marcin Szala)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Manastir_Visoki_De%C4%8Dani_(%D0%9C%D0%B0%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D1%80_%D0%92%D0%B8%D1%81%D0%BE%D0%BA%D0%B8_%D0%94%D0%B5%D1%87%D0%B0%D0%BD%D0%B8)_-_by_Pudelek..jpg",
  "wide": true
 },
 "latvia": {
  "alt": "The red-brick towers of Turaida Castle, Latvia",
  "title": "Turaida Castle",
  "by": "Pudelek (Marcin Szala)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Turaida_Castle.JPG",
  "wide": true
 },
 "liechtenstein": {
  "alt": "Vaduz Castle with mountains behind it, Liechtenstein",
  "title": "Liechtenstein asv2022-10 img01 Vaduz Schloss",
  "by": "A.Savin, Wikipedia",
  "lic": "Free Art License 1.3",
  "licurl": "https://artlibre.org/licence/lal/en/",
  "page": "https://commons.wikimedia.org/wiki/File:Liechtenstein_asv2022-10_img01_Vaduz_Schloss.jpg",
  "wide": true
 },
 "lithuania": {
  "alt": "Trakai Island Castle on its lake, Lithuania",
  "title": "Trakai Island Castle, Lithuania - Diliff",
  "by": "Diliff",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Trakai_Island_Castle,_Lithuania_-_Diliff.jpg",
  "wide": true
 },
 "luxembourg": {
  "alt": "A village by the river Our among green hills, Luxembourg",
  "title": "Bivels Gesamtansicht",
  "by": "Palauenc05",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bivels_Gesamtansicht.jpg",
  "wide": true
 },
 "malta": {
  "alt": "A painted boat in the harbour by Valletta, Malta",
  "title": "Small boat at the Senglea waterfront with Birgu in the background, Malta (PPL1-Corrected) julesvernex2",
  "by": "Jules Verne Times Two",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Small_boat_at_the_Senglea_waterfront_with_Birgu_in_the_background,_Malta_(PPL1-Corrected)_julesvernex2.jpg",
  "wide": true
 },
 "moldova": {
  "alt": "The Nativity Cathedral in Chișinău, Moldova",
  "title": "Nativity Cathedral, Chișinău",
  "by": "Pudelek",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Nativity_Cathedral,_Chi%C8%99in%C4%83u.jpg",
  "wide": true
 },
 "monaco": {
  "alt": "Monaco's harbour and rock from above",
  "title": "Hafen und Felsen von Monaco-La Turbie",
  "by": "Tobi 87",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Hafen_und_Felsen_von_Monaco-La_Turbie.jpg",
  "wide": true
 },
 "montenegro": {
  "alt": "A church above the Bay of Kotor, Montenegro",
  "title": "20090719 Crkva Gospa od Zdravlja Kotor Bay Montenegro",
  "by": "Ggia",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:20090719_Crkva_Gospa_od_Zdravlja_Kotor_Bay_Montenegro.jpg",
  "wide": true
 },
 "netherlands": {
  "alt": "A windmill beside the water in Amsterdam-Driemond, Netherlands",
  "title": "Amsterdam-Driemond, de Gemeenschapsmolen RM504564 IMG 8501 2025-06-29 09.58",
  "by": "Michielverbeek",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Amsterdam-Driemond,_de_Gemeenschapsmolen_RM504564_IMG_8501_2025-06-29_09.58.jpg",
  "wide": true
 },
 "north-macedonia": {
  "alt": "The Church of St. John at Kaneo above Lake Ohrid, North Macedonia",
  "title": "2011 Ochryda, Cerkiew św. Jana Teologa w Kaneo (04)",
  "by": "Marcin Konsek",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:2011_Ochryda,_Cerkiew_%C5%9Bw._Jana_Teologa_w_Kaneo_(04).jpg",
  "wide": true
 },
 "norway": {
  "alt": "Rocks and mountains around a fjord, Norway",
  "title": "Autumn view over Mefjorden towards north, Senja, Troms og Finnmark, Norway, 2015 September",
  "by": "Ximonic (Simo Räsänen)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Autumn_view_over_Mefjorden_towards_north,_Senja,_Troms_og_Finnmark,_Norway,_2015_September.jpg",
  "wide": true
 },
 "poland": {
  "alt": "The waterfront of Gdańsk with its old crane, Poland",
  "title": "Calle Dlugie Pobrzeze, Gdansk, Polonia, 2013-05-20, DD 06",
  "by": "Diego Delso",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Calle_Dlugie_Pobrzeze,_Gdansk,_Polonia,_2013-05-20,_DD_06.jpg",
  "wide": true
 },
 "romania": {
  "alt": "Corvin Castle in Hunedoara, Romania",
  "title": "Hunedoara Castle (Vajdahunyadi vár) by Pudelek",
  "by": "Pudelek",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Hunedoara_Castle_(Vajdahunyadi_v%C3%A1r)_by_Pudelek.jpg",
  "wide": true
 },
 "russia": {
  "alt": "Saint Basil's Cathedral on Red Square, Russia",
  "title": "KLNG MSK 16",
  "by": "From Oka",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:KLNG_MSK_16.jpg",
  "wide": true
 },
 "san-marino": {
  "alt": "The Guaita fortress on Mount Titano, San Marino",
  "title": "Fortress of Guaita 2013-09-19",
  "by": "Max_Ryazanov",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Fortress_of_Guaita_2013-09-19.jpg",
  "wide": true
 },
 "serbia": {
  "alt": "Golubac Fortress on the Danube, Serbia",
  "title": "Fortress Golubac 05",
  "by": "Miomir Magdevski",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Fortress_Golubac_05.jpg",
  "wide": true
 },
 "slovakia": {
  "alt": "Bratislava's rooftops and St. Martin's Cathedral, Slovakia",
  "title": "Bratislava (Pressburg, Pozsony) - panorama",
  "by": "Pudelek (Marcin Szala)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bratislava_(Pressburg,_Pozsony)_-_panorama.jpg",
  "wide": true
 },
 "slovenia": {
  "alt": "Lake Bled and its island through the trees, Slovenia",
  "title": "Bled Island 05",
  "by": "Krzysztof Golik",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bled_Island_05.jpg",
  "wide": true
 },
 "sweden": {
  "alt": "Stockholm's old town from the water, Sweden",
  "title": "Gamla Stan - panoramio (5)",
  "by": "Jorge Franganillo",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Gamla_Stan_-_panoramio_(5).jpg",
  "wide": true
 },
 "switzerland": {
  "alt": "The Matterhorn under racing clouds, Switzerland",
  "title": "Matterhorn, March 2019 (01)",
  "by": "Liridon",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Matterhorn,_March_2019_(01).jpg",
  "wide": true
 },
 "ukraine": {
  "alt": "The fortress of Kamianets-Podilskyi at sunset, Ukraine",
  "title": "68-104-9007 Kamianets-Podilskyi Fortress RB 18 2",
  "by": "Rbrechko",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:68-104-9007_Kamianets-Podilskyi_Fortress_RB_18_2.jpg",
  "wide": true
 },
 "vatican-city": {
  "alt": "St. Peter's Basilica and its square, Vatican City",
  "title": "Piazza San Pietro - panoramio (1)",
  "by": "Carlo Pelagalli",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Piazza_San_Pietro_-_panoramio_(1).jpg",
  "wide": true
 },
 "faroe-islands": {
  "alt": "Turf-roofed houses and a lagoon at Saksun, Faroe Islands",
  "title": "Saksun, Faroe Islands",
  "by": "MiroRosa",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Saksun,_Faroe_Islands.jpg",
  "wide": true
 },
 "gibraltar": {
  "alt": "The Rock of Gibraltar behind a sandy beach",
  "title": "Gibraltar 03",
  "by": "Mihael Grmek",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Gibraltar_03.jpg",
  "wide": true
 },
 "isle-of-man": {
  "alt": "Peel Castle beside the sea, Isle of Man",
  "title": "A view of Peel Castle - geograph.org.uk - 4872919",
  "by": "Neil Theasby",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:A_view_of_Peel_Castle_-_geograph.org.uk_-_4872919.jpg",
  "wide": true
 },
 "jersey": {
  "alt": "A sandy bay seen from castle walls, Jersey",
  "title": "IMG 2441 View from Mont Orgueil Jersey august 2006",
  "by": "Ellywa",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:IMG_2441_View_from_Mont_Orgueil_Jersey_august_2006.JPG",
  "wide": true
 },
 "guernsey": {
  "alt": "Castle Cornet and the harbour, Guernsey",
  "title": "Castle Cornet 2009 gg",
  "by": "Man vyi",
  "lic": "Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Castle_Cornet_2009_gg.jpg",
  "wide": true
 },
 "svalbard": {
  "alt": "Longyearbyen below snow-streaked mountains, Svalbard",
  "title": "2025 Longyearbyen - by 2eight - 9SC0096",
  "by": "Stefan Brending (2eight)",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:2025_Longyearbyen_-_by_2eight_-_9SC0096.jpg",
  "wide": true
 },
 "belize": {
  "alt": "Turquoise water beside Caye Caulker, Belize",
  "title": "Caye Caulker Belize aerial (20688990128)",
  "by": "dronepicr",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Caye_Caulker_Belize_aerial_(20688990128).jpg",
  "wide": true
 },
 "el-salvador": {
  "alt": "The green crater lake of the Santa Ana volcano, El Salvador",
  "title": "Cratère du Volcan de Santa Ana, Salvador",
  "by": "Emberlifi",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Crat%C3%A8re_du_Volcan_de_Santa_Ana,_Salvador.jpg",
  "wide": true
 },
 "guatemala": {
  "alt": "A wooden pier on Lake Atitlán, Guatemala",
  "title": "Atitlan lake from San Juan La Laguna harbour",
  "by": "Chixoy",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Atitlan_lake_from_San_Juan_La_Laguna_harbour.jpg",
  "wide": true
 },
 "honduras": {
  "alt": "A yellow boat on clear water in Roatán, Honduras",
  "title": "Bay at Roatán",
  "by": "JurriaanH",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bay_at_Roat%C3%A1n.jpg",
  "wide": true
 },
 "nicaragua": {
  "alt": "Granada's cathedral above red rooftops, Nicaragua",
  "title": "Granada Nicaragua",
  "by": "Haakon S. Krohn",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Granada_Nicaragua.jpg",
  "wide": true
 },
 "panama": {
  "alt": "Boats and houses on Taboga Island, Panama",
  "title": "TabogaBeach",
  "by": "Ayaita",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:TabogaBeach.JPG",
  "wide": true
 },
 "greenland": {
  "alt": "Icebergs in blue water near Ilulissat, Greenland",
  "title": "024 Aerial view of Jakobshavn Glacier at Disko Bay (Greenland) Photo by Giles Laurent",
  "by": "Giles Laurent",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:024_Aerial_view_of_Jakobshavn_Glacier_at_Disko_Bay_(Greenland)_Photo_by_Giles_Laurent.jpg",
  "wide": true
 },
 "bermuda": {
  "alt": "A small cove with pale sand and dark rocks, Bermuda",
  "title": "Bermuda (UK) image number 293 Horseshoe Bay beach",
  "by": "Tomwsulcer",
  "lic": "CC0 1.0",
  "licurl": "https://creativecommons.org/publicdomain/zero/1.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bermuda_(UK)_image_number_293_Horseshoe_Bay_beach.jpg",
  "wide": true
 },
 "st-pierre-and-miquelon": {
  "alt": "A cabin on the shore of Île aux Marins, St. Pierre and Miquelon",
  "title": "House on L'île aux Marins 17",
  "by": "Keizers",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:House_on_L%27%C3%AEle_aux_Marins_17.jpg",
  "wide": true
 },
 "bolivia": {
  "alt": "Giant cacti beside the Uyuni salt flat, Bolivia",
  "title": "On and around Bolivias' Salar de Uyuni - a short drive to, & atop the Isla Incahuasi, an island in the middle of vast whiteness - looking back from whence we came, the Volcan Co. Tunupa (5400m) - (24544044010)",
  "by": "Murray Foubister",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:On_and_around_Bolivias%27_Salar_de_Uyuni_-_a_short_drive_to,_%26_atop_the_Isla_Incahuasi,_an_island_in_the_middle_of_vast_whiteness_-_looking_back_from_whence_we_came,_the_Volcan_Co._Tunupa_(5400m)_-_(24544044010).jpg",
  "wide": true
 },
 "chile": {
  "alt": "A salt lagoon in the Atacama at sunset, Chile",
  "title": "Salar de Atacama",
  "by": "Francesco Mocellin",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Salar_de_Atacama.jpg",
  "wide": true
 },
 "ecuador": {
  "alt": "The red rooftops of Cuenca, Ecuador",
  "title": "Cuenca, Ecuador 01",
  "by": "Bernard Gagnon",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Cuenca,_Ecuador_01.jpg",
  "wide": true
 },
 "guyana": {
  "alt": "Kaieteur Falls dropping into the rainforest, Guyana",
  "title": "Kaieteur Falls Guyana (2) 2007",
  "by": "Bill Cameron",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Kaieteur_Falls_Guyana_(2)_2007.jpg",
  "wide": true
 },
 "paraguay": {
  "alt": "The Jesuit ruins of Trinidad, Paraguay",
  "title": "Jesuit Missions of La Santísima Trinidad - panoramio (1)",
  "by": "ogwen",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Jesuit_Missions_of_La_Sant%C3%ADsima_Trinidad_-_panoramio_(1).jpg",
  "wide": true
 },
 "suriname": {
  "alt": "A pink and white wooden house in Paramaribo, Suriname",
  "title": "Grote Combeweg 35 Paramaribo",
  "by": "Jashda",
  "lic": "CC0 1.0",
  "licurl": "https://creativecommons.org/publicdomain/zero/1.0",
  "page": "https://commons.wikimedia.org/wiki/File:Grote_Combeweg_35_Paramaribo.jpg",
  "wide": true
 },
 "uruguay": {
  "alt": "The white walls of Casapueblo near Punta del Este, Uruguay",
  "title": "Casapueblo",
  "by": "Wagner T. Cassimiro \"Aranha\"",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Casapueblo.jpg",
  "wide": true
 },
 "venezuela": {
  "alt": "Palm trees reflected in a lake, Venezuela",
  "title": "Panoramic view of Miranda Park, Caracas",
  "by": "Wilfredo Rodríguez (Wilfredor)",
  "lic": "CC0 1.0",
  "licurl": "https://creativecommons.org/publicdomain/zero/1.0",
  "page": "https://commons.wikimedia.org/wiki/File:Panoramic_view_of_Miranda_Park,_Caracas.JPG",
  "wide": true
 },
 "french-guiana": {
  "alt": "Devil's Island framed by palm trees, French Guiana",
  "title": "Island \"bagne Kourou\"",
  "by": "Msire",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Island_%22bagne_Kourou%22.jpg",
  "wide": true
 },
 "falkland-islands": {
  "alt": "A king penguin in close-up, Falkland Islands",
  "title": "Falkland Islands Penguins 49",
  "by": "Ben Tubby",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Falkland_Islands_Penguins_49.jpg",
  "wide": true
 },
 "anguilla": {
  "alt": "Palm trees on tiny Sandy Island, Anguilla",
  "title": "Sandy Island, Anguilla",
  "by": "alljengi",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sandy_Island,_Anguilla.jpg",
  "wide": true
 },
 "bonaire": {
  "alt": "The beach at Lac Bay, Bonaire",
  "title": "Coast at Lac Bai (Bonaire 2014) (15073094883)",
  "by": "Paul Arps",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Coast_at_Lac_Bai_(Bonaire_2014)_(15073094883).jpg",
  "wide": true
 },
 "british-virgin-islands": {
  "alt": "Boats in a turquoise bay, British Virgin Islands",
  "title": "British Virgin Islands — Jost van Dyke — White Bay?",
  "by": "Mattes",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:British_Virgin_Islands_%E2%80%94_Jost_van_Dyke_%E2%80%94_White_Bay%3F.JPG",
  "wide": true
 },
 "cayman-islands": {
  "alt": "White sand and clear water at Seven Mile Beach, Cayman Islands",
  "title": "Seven Mile Beach Facing North",
  "by": "Coolcaesar",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Seven_Mile_Beach_Facing_North.jpg",
  "wide": true
 },
 "guadeloupe": {
  "alt": "Palm leaves over the beach at La Perle, Guadeloupe",
  "title": "Plage de la perle",
  "by": "Sam5993",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Plage_de_la_perle.jpg",
  "wide": true
 },
 "martinique": {
  "alt": "The palm-lined beach at Les Salines, Martinique",
  "title": "Les Salines beach",
  "by": "Sapakagadewmoinjadiw",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Les_Salines_beach.jpg",
  "wide": true
 },
 "montserrat": {
  "alt": "The green slopes of the volcano, Montserrat",
  "title": "Montserrat, Karibik - 2012-03-04 - at Windy Hill and St. George's Hill - panoramio",
  "by": "giggel",
  "lic": "CC BY 3.0",
  "licurl": "https://creativecommons.org/licenses/by/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Montserrat,_Karibik_-_2012-03-04_-_at_Windy_Hill_and_St._George%27s_Hill_-_panoramio.jpg",
  "wide": true
 },
 "puerto-rico": {
  "alt": "El Morro fortress in San Juan from the air, Puerto Rico",
  "title": "Castillo San Felipe del Morro aerial, May 2024 - 01 (cropped)",
  "by": "Nils Huenerfuerst",
  "lic": "CC BY 4.0",
  "licurl": "https://creativecommons.org/licenses/by/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Castillo_San_Felipe_del_Morro_aerial,_May_2024_-_01_(cropped).jpg",
  "wide": true
 },
 "saba": {
  "alt": "Windwardside among green hills, Saba",
  "title": "View from Mt Scenery, Saba",
  "by": "Radioflux",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:View_from_Mt_Scenery,_Saba.jpg",
  "wide": true
 },
 "st-barths": {
  "alt": "Gustavia's harbour behind tall cacti, St. Barths",
  "title": "Fort Gustave over Gustavia, St. Barths - panoramio",
  "by": "SV Zanshin",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Fort_Gustave_over_Gustavia,_St._Barths_-_panoramio.jpg",
  "wide": true
 },
 "st-eustatius": {
  "alt": "The Quill volcano above the coast, St. Eustatius",
  "title": "Quill dormant vulcano (cropped)",
  "by": "Walter Hellebrand",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Quill_dormant_vulcano_(cropped).jpg",
  "wide": true
 },
 "turks-and-caicos": {
  "alt": "Small islands in the turquoise water of Chalk Sound, Turks and Caicos Islands",
  "title": "Chalk Sound",
  "by": "Tim Sackton",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Chalk_Sound.jpg",
  "wide": true
 },
 "us-virgin-islands": {
  "alt": "Magens Bay from above, US Virgin Islands",
  "title": "2013 Magens Bay, USVI",
  "by": "Farragutful",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:2013_Magens_Bay,_USVI.JPG",
  "wide": true
 },
 "fiji": {
  "alt": "A beach below the peak of Monuriki, Fiji",
  "title": "Monuriki Island 20150108",
  "by": "KhufuOsiris",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Monuriki_Island_20150108.jpg",
  "wide": true
 },
 "kiribati": {
  "alt": "Palm trees leaning over a white beach, Kiribati",
  "title": "Kiribati(019)",
  "by": "Vladimir Lysenko (I.)",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Kiribati(019).JPG",
  "wide": true
 },
 "marshall-islands": {
  "alt": "A palm tree by the lagoon in Majuro, Marshall Islands",
  "title": "Landscape, Majuro, Marshall Islands, February 2012. Photo- Erin Magee - DFAT (12426188673)",
  "by": "Department of Foreign Affairs and Trade",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Landscape,_Majuro,_Marshall_Islands,_February_2012._Photo-_Erin_Magee_-_DFAT_(12426188673).jpg",
  "wide": true
 },
 "micronesia": {
  "alt": "The basalt walls of Nan Madol beside a canal, Micronesia",
  "title": "Nan Madol and canal 2",
  "by": "Uhooep",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Nan_Madol_and_canal_2.jpg",
  "wide": true
 },
 "nauru": {
  "alt": "Coral pinnacles in blue water, Nauru",
  "title": "Living on a Blue Planet - Nauru",
  "by": "Hadi Zaher",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Living_on_a_Blue_Planet_-_Nauru.jpg",
  "wide": true
 },
 "palau": {
  "alt": "Green islands in a blue lagoon from the air, Palau",
  "title": "Ngerukewid-2016-aerial-view-Luka-Peternel",
  "by": "Luka Peternel",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Ngerukewid-2016-aerial-view-Luka-Peternel.jpg",
  "wide": true
 },
 "papua-new-guinea": {
  "alt": "A smoking volcano by the sea near Rabaul, Papua New Guinea",
  "title": "Turanguna and Kombiu",
  "by": "Taro Taylor",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Turanguna_and_Kombiu.jpg",
  "wide": true
 },
 "samoa": {
  "alt": "A white beach with palm trees on Upolu, Samoa",
  "title": "Beach on Upolu Island, Samoa, 2009",
  "by": "Stephen Glauser",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Beach_on_Upolu_Island,_Samoa,_2009.jpg",
  "wide": true
 },
 "solomon-islands": {
  "alt": "Tall palms leaning over a beach, Solomon Islands",
  "title": "Lavunguferryday",
  "by": "Phenss",
  "lic": "Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Lavunguferryday.jpg",
  "wide": true
 },
 "tonga": {
  "alt": "A low, palm-covered island in clear water, Tonga",
  "title": "'Atata Island",
  "by": "Haanofonua",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:%27Atata_Island.JPG",
  "wide": true
 },
 "tuvalu": {
  "alt": "A sandy beach and deep blue sky on Funafuti, Tuvalu",
  "title": "Tuvalu - Funafuti - Beach - 3-2000",
  "by": "mrlins",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Tuvalu_-_Funafuti_-_Beach_-_3-2000.jpg",
  "wide": true
 },
 "vanuatu": {
  "alt": "A busy beach and bay with a mountain behind, Vanuatu",
  "title": "Carnival Cruises - Mystery Island. Vanuatu 2009. Photo- AusAID (10678877085)",
  "by": "Department of Foreign Affairs and Trade",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Carnival_Cruises_-_Mystery_Island._Vanuatu_2009._Photo-_AusAID_(10678877085).jpg",
  "wide": true
 },
 "american-samoa": {
  "alt": "Ofu Beach with green peaks behind it, American Samoa",
  "title": "Ofu Beach American Samoa US National Park Service",
  "by": "U.S. National Park Service",
  "lic": "Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Ofu_Beach_American_Samoa_US_National_Park_Service.jpg",
  "wide": true
 },
 "cook-islands": {
  "alt": "One Foot Island in Aitutaki's lagoon from the air, Cook Islands",
  "title": "One Foot Island Aitutaki Cook Islands (5651684648)",
  "by": "RDPixelShop",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:One_Foot_Island_Aitutaki_Cook_Islands_(5651684648).jpg",
  "wide": true
 },
 "french-polynesia": {
  "alt": "Bora Bora's peaks from the water, French Polynesia",
  "title": "Bora Bora island (Hitiaa Bay)",
  "by": "Sergio Calleja (Life is a trip)",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Bora_Bora_island_(Hitiaa_Bay).jpg",
  "wide": true
 },
 "guam": {
  "alt": "A sailboat below the cliffs of Two Lovers Point, Guam",
  "title": "Sailboat with Two Lovers Point in Tumon Bay, Guam",
  "by": "CMSGT Don Sutherland, USAF",
  "lic": "Public domain",
  "licurl": "https://creativecommons.org/publicdomain/mark/1.0",
  "page": "https://commons.wikimedia.org/wiki/File:Sailboat_with_Two_Lovers_Point_in_Tumon_Bay,_Guam.jpg",
  "wide": true
 },
 "new-caledonia": {
  "alt": "Tall pines around a bright lagoon on the Isle of Pines, New Caledonia",
  "title": "09JAN2011 052",
  "by": "René Moutouh",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:09JAN2011_052.jpg",
  "wide": true
 },
 "niue": {
  "alt": "The green and blue Limu Pools, Niue",
  "title": "Limu Pools wide-angle view",
  "by": "Pseudopanax",
  "lic": "Public domain",
  "page": "https://commons.wikimedia.org/wiki/File:Limu_Pools_wide-angle_view.jpg",
  "wide": true
 },
 "northern-mariana-islands": {
  "alt": "The beach on Managaha Island, Northern Mariana Islands",
  "title": "ManagahaIsland",
  "by": "Buffaboy",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:ManagahaIsland.jpg",
  "wide": true
 },
 "norfolk-island": {
  "alt": "Old Kingston and the reef from the hill, Norfolk Island",
  "title": "Kingston from Flagstaff Hill",
  "by": "Inas",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:Kingston_from_Flagstaff_Hill.jpg",
  "wide": true
 },
 "wallis-and-futuna": {
  "alt": "Thatched buildings along the shore, Wallis and Futuna",
  "title": "287 Place Sagato Soane le lendemain de la fête du territoire 2017 (36269295603)",
  "by": "Brigitte & Heinz",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:287_Place_Sagato_Soane_le_lendemain_de_la_f%C3%AAte_du_territoire_2017_(36269295603).jpg",
  "wide": true
 },
 "christmas-island": {
  "alt": "Flying Fish Cove below forested cliffs, Christmas Island",
  "title": "Christmas Island (5775100858)",
  "by": "DIAC images",
  "lic": "CC BY 2.0",
  "licurl": "https://creativecommons.org/licenses/by/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Christmas_Island_(5775100858).jpg",
  "wide": true
 },
 "cocos-islands": {
  "alt": "A clear lagoon edged with palms, Cocos (Keeling) Islands",
  "title": "Cocos (Keeling) Islands (32206670676)",
  "by": "paullymac",
  "lic": "CC BY-SA 2.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/2.0",
  "page": "https://commons.wikimedia.org/wiki/File:Cocos_(Keeling)_Islands_(32206670676).jpg",
  "wide": true
 },
 "tokelau": {
  "alt": "A boat in the shallow lagoon at Nukunonu, Tokelau",
  "title": "Nukunonu Lagoon20070716",
  "by": "CloudSurfer",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Nukunonu_Lagoon20070716.jpg",
  "wide": true
 },
 "pitcairn-islands": {
  "alt": "Adamstown's houses on a green slope above the sea, Pitcairn Islands",
  "title": "Adamstown1",
  "by": "Makemake at de.wikipedia",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Adamstown1.jpg",
  "wide": true
 },
 "antarctica": {
  "alt": "A snowy peak reflected in still water in the Lemaire Channel, Antarctica",
  "title": "00 2286 Lemaire Channel (Antarctic Peninsula) - Fesformation",
  "by": "W. Bulach",
  "lic": "CC BY-SA 4.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/4.0",
  "page": "https://commons.wikimedia.org/wiki/File:00_2286_Lemaire_Channel_(Antarctic_Peninsula)_-_Fesformation.jpg",
  "wide": true
 }
};
const HEROES=["st-lucia", "greece", "maldives", "peru"];
