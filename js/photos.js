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
  "title": "Atardece en el campo",
  "by": "Ivan2010",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Atardece_en_el_campo.JPG",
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
  "alt": "A whitewashed chapel with blue domes in Santorini, Greece",
  "title": "Chapel near Megalochori at the crater rim - Santorini - Greece - 03",
  "by": "Norbert Nagel",
  "lic": "CC BY-SA 3.0",
  "licurl": "https://creativecommons.org/licenses/by-sa/3.0",
  "page": "https://commons.wikimedia.org/wiki/File:Chapel_near_Megalochori_at_the_crater_rim_-_Santorini_-_Greece_-_03.jpg",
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
 }
};
const HEROES=["st-lucia", "peru", "japan", "italy"];
