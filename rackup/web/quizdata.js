/* Facts for Rare Find and Close Call, written for Scrabbler. tools/check-quiz.mjs looks for mistakes.
   A name can have other spellings after it: "United States=usa=america". Order in the rarity lists: what most people say; less often; seldom; hardly anyone. */
window.QUIZDATA={
// name=other names;continent;how rare 1-4;capital;people in millions;thousand square km;L landlocked, I island
countries:`Afghanistan;Asia;2;Kabul;41;652;L
Albania;Europe;3;Tirana;2.8;28.7;
Algeria;Africa;2;Algiers;45;2382;
Andorra;Europe;4;Andorra la Vella;0.08;0.47;L
Angola;Africa;3;Luanda;36;1247;
Antigua and Barbuda=antigua;North America;4;Saint John's;0.09;0.44;I
Argentina;South America;1;Buenos Aires;46;2780;
Armenia;Asia;3;Yerevan;2.8;29.7;L
Australia;Oceania;1;Canberra;26;7692;I
Austria;Europe;2;Vienna;9;83.9;L
Azerbaijan;Asia;4;Baku;10;86.6;L
Bahamas;North America;2;Nassau;0.41;13.9;I
Bahrain;Asia;3;Manama;1.5;0.78;I
Bangladesh;Asia;2;Dhaka;171;148;
Barbados;North America;3;Bridgetown;0.28;0.43;I
Belarus;Europe;3;Minsk;9.2;208;L
Belgium;Europe;2;Brussels;12;30.5;
Belize;North America;3;Belmopan;0.41;23;
Benin;Africa;4;Porto-Novo;13;115;
Bhutan;Asia;4;Thimphu;0.78;38.4;L
Bolivia;South America;2;Sucre=la paz;12;1099;L
Bosnia and Herzegovina=bosnia;Europe;3;Sarajevo;3.2;51.2;
Botswana;Africa;3;Gaborone;2.6;582;L
Brazil;South America;1;Brasília;215;8516;
Brunei;Asia;4;Bandar Seri Begawan;0.45;5.8;I
Bulgaria;Europe;3;Sofia;6.5;111;
Burkina Faso;Africa;4;Ouagadougou;23;273;L
Burundi;Africa;4;Gitega=bujumbura;13;27.8;L
Cambodia;Asia;2;Phnom Penh;17;181;
Cameroon;Africa;3;Yaoundé;28;475;
Canada;North America;1;Ottawa;39;9985;
Cape Verde=cabo verde;Africa;4;Praia;0.59;4;I
Central African Republic=car;Africa;4;Bangui;5.6;623;L
Chad;Africa;3;N'Djamena;18;1284;L
Chile;South America;1;Santiago;20;756;
China;Asia;1;Beijing;1412;9597;
Colombia;South America;1;Bogotá;52;1142;
Comoros;Africa;4;Moroni;0.84;1.9;I
Costa Rica;North America;2;San José;5.2;51.1;
Croatia;Europe;2;Zagreb;3.9;56.6;
Cuba;North America;1;Havana;11;110;I
Cyprus;Europe;3;Nicosia;1.3;9.3;I
Czechia=czech republic;Europe;2;Prague;10.7;78.9;L
Democratic Republic of the Congo=dr congo=drc=congo kinshasa;Africa;2;Kinshasa;99;2345;
Denmark;Europe;2;Copenhagen;5.9;43.1;
Djibouti;Africa;4;Djibouti;1.1;23.2;
Dominica;North America;4;Roseau;0.07;0.75;I
Dominican Republic;North America;2;Santo Domingo;11;48.7;I
East Timor=timor leste;Asia;4;Dili;1.3;14.9;I
Ecuador;South America;2;Quito;18;277;
Egypt;Africa;1;Cairo;111;1002;
El Salvador;North America;2;San Salvador;6.3;21;
Equatorial Guinea;Africa;4;Malabo;1.7;28.1;
Eritrea;Africa;4;Asmara;3.7;118;
Estonia;Europe;3;Tallinn;1.3;45.2;
Eswatini=swaziland;Africa;4;Mbabane=lobamba;1.2;17.4;L
Ethiopia;Africa;2;Addis Ababa;123;1104;L
Fiji;Oceania;2;Suva;0.93;18.3;I
Finland;Europe;2;Helsinki;5.6;338;
France;Europe;1;Paris;68;552;
Gabon;Africa;4;Libreville;2.4;268;
Gambia;Africa;4;Banjul;2.7;11;
Georgia;Asia;3;Tbilisi;3.7;69.7;
Germany;Europe;1;Berlin;84;357;
Ghana;Africa;2;Accra;33;239;
Greece;Europe;1;Athens;10.4;132;
Grenada;North America;3;St. George's=saint georges;0.13;0.34;I
Guatemala;North America;2;Guatemala City;17;109;
Guinea;Africa;4;Conakry;14;246;
Guinea-Bissau;Africa;4;Bissau;2.1;36.1;
Guyana;South America;4;Georgetown;0.81;215;
Haiti;North America;2;Port-au-Prince;11.6;27.8;I
Honduras;North America;2;Tegucigalpa;10.4;112;
Hungary;Europe;2;Budapest;9.6;93;L
Iceland;Europe;1;Reykjavik;0.38;103;I
India;Asia;1;New Delhi=delhi;1417;3287;
Indonesia;Asia;2;Jakarta;276;1905;I
Iran;Asia;1;Tehran;89;1648;
Iraq;Asia;1;Baghdad;44;438;
Ireland;Europe;1;Dublin;5.1;70.3;I
Israel;Asia;1;Jerusalem;9.6;20.8;
Italy;Europe;1;Rome;59;301;
Ivory Coast=cote divoire;Africa;3;Yamoussoukro=abidjan;28;322;
Jamaica;North America;1;Kingston;2.8;11;I
Japan;Asia;1;Tokyo;125;378;I
Jordan;Asia;2;Amman;11;89.3;
Kazakhstan;Asia;3;Astana;20;2725;L
Kenya;Africa;1;Nairobi;54;580;
Kiribati;Oceania;4;South Tarawa=tarawa;0.13;0.81;I
Kuwait;Asia;3;Kuwait City;4.3;17.8;
Kyrgyzstan;Asia;4;Bishkek;7;200;L
Laos;Asia;3;Vientiane;7.5;237;L
Latvia;Europe;3;Riga;1.9;64.6;
Lebanon;Asia;2;Beirut;5.5;10.5;
Lesotho;Africa;4;Maseru;2.3;30.4;L
Liberia;Africa;3;Monrovia;5.3;111;
Libya;Africa;2;Tripoli;6.8;1760;
Liechtenstein;Europe;4;Vaduz;0.04;0.16;L
Lithuania;Europe;3;Vilnius;2.8;65.3;
Luxembourg;Europe;3;Luxembourg=luxembourg city;0.65;2.6;L
Madagascar;Africa;2;Antananarivo;30;587;I
Malawi;Africa;4;Lilongwe;20;118;L
Malaysia;Asia;2;Kuala Lumpur;34;331;
Maldives;Asia;3;Malé;0.52;0.3;I
Mali;Africa;3;Bamako;23;1240;L
Malta;Europe;3;Valletta;0.53;0.32;I
Marshall Islands;Oceania;4;Majuro;0.04;0.18;I
Mauritania;Africa;4;Nouakchott;4.7;1031;
Mauritius;Africa;4;Port Louis;1.3;2;I
Mexico;North America;1;Mexico City;128;1964;
Micronesia;Oceania;4;Palikir;0.11;0.7;I
Moldova;Europe;4;Chișinău;2.5;33.8;L
Monaco;Europe;3;Monaco;0.04;0.002;
Mongolia;Asia;2;Ulaanbaatar=ulan bator;3.4;1564;L
Montenegro;Europe;4;Podgorica;0.62;13.8;
Morocco;Africa;1;Rabat;37;447;
Mozambique;Africa;3;Maputo;33;802;
Myanmar=burma;Asia;3;Naypyidaw;54;677;
Namibia;Africa;3;Windhoek;2.6;826;
Nauru;Oceania;4;Yaren;0.01;0.021;I
Nepal;Asia;2;Kathmandu;30;147;L
Netherlands=holland;Europe;2;Amsterdam;17.7;41.9;
New Zealand=nz;Oceania;1;Wellington;5.1;270;I
Nicaragua;North America;2;Managua;6.9;130;
Niger;Africa;3;Niamey;26;1267;L
Nigeria;Africa;1;Abuja;219;924;
North Korea;Asia;1;Pyongyang;26;121;
North Macedonia=macedonia;Europe;4;Skopje;1.8;25.7;L
Norway;Europe;1;Oslo;5.5;324;
Oman;Asia;3;Muscat;4.6;310;
Pakistan;Asia;1;Islamabad;236;882;
Palau;Oceania;4;Ngerulmud;0.02;0.46;I
Panama;North America;2;Panama City;4.4;75.4;
Papua New Guinea=png;Oceania;3;Port Moresby;10;463;I
Paraguay;South America;3;Asunción;6.8;407;L
Peru;South America;1;Lima;34;1285;
Philippines;Asia;2;Manila;116;300;I
Poland;Europe;1;Warsaw;38;313;
Portugal;Europe;1;Lisbon;10.4;92.1;
Qatar;Asia;2;Doha;2.7;11.6;
Republic of the Congo=congo=congo brazzaville;Africa;3;Brazzaville;6;342;
Romania;Europe;2;Bucharest;19;238;
Russia;Europe;1;Moscow;144;17098;
Rwanda;Africa;2;Kigali;14;26.3;L
Saint Kitts and Nevis=st kitts and nevis=st kitts=saint kitts;North America;4;Basseterre;0.05;0.26;I
Saint Lucia=st lucia;North America;3;Castries;0.18;0.62;I
Saint Vincent and the Grenadines=st vincent and the grenadines=st vincent=saint vincent;North America;4;Kingstown;0.1;0.39;I
Samoa;Oceania;3;Apia;0.22;2.8;I
San Marino;Europe;4;San Marino;0.03;0.061;L
São Tomé and Príncipe=sao tome;Africa;4;São Tomé;0.23;0.96;I
Saudi Arabia;Asia;1;Riyadh;36;2150;
Senegal;Africa;3;Dakar;17;197;
Serbia;Europe;3;Belgrade;6.8;88.4;L
Seychelles;Africa;4;Victoria;0.1;0.45;I
Sierra Leone;Africa;3;Freetown;8.6;71.7;
Singapore;Asia;2;Singapore;5.6;0.73;I
Slovakia;Europe;3;Bratislava;5.4;49;L
Slovenia;Europe;3;Ljubljana;2.1;20.3;
Solomon Islands;Oceania;4;Honiara;0.72;28.9;I
Somalia;Africa;2;Mogadishu;18;638;
South Africa;Africa;1;Pretoria=cape town=bloemfontein;60;1221;
South Korea=korea;Asia;1;Seoul;52;100;
South Sudan;Africa;4;Juba;11;620;L
Spain;Europe;1;Madrid;48;506;
Sri Lanka;Asia;2;Sri Jayawardenepura Kotte=colombo=kotte;22;65.6;I
Sudan;Africa;2;Khartoum;47;1886;
Suriname;South America;4;Paramaribo;0.62;164;
Sweden;Europe;1;Stockholm;10.5;450;
Switzerland;Europe;1;Bern;8.8;41.3;L
Syria;Asia;2;Damascus;22;185;
Tajikistan;Asia;4;Dushanbe;10;143;L
Tanzania;Africa;2;Dodoma=dar es salaam;65;945;
Thailand;Asia;1;Bangkok;72;513;
Togo;Africa;4;Lomé;8.8;56.8;
Tonga;Oceania;3;Nuku'alofa;0.11;0.75;I
Trinidad and Tobago=trinidad;North America;3;Port of Spain;1.5;5.1;I
Tunisia;Africa;3;Tunis;12;164;
Turkey=turkiye;Asia;1;Ankara;85;784;
Turkmenistan;Asia;4;Ashgabat;6.4;488;L
Tuvalu;Oceania;4;Funafuti;0.01;0.026;I
Uganda;Africa;2;Kampala;47;242;L
Ukraine;Europe;1;Kyiv=kiev;38;604;
United Arab Emirates=uae;Asia;2;Abu Dhabi;9.4;83.6;
United Kingdom=uk=great britain=britain=england=scotland=wales;Europe;1;London;67;243;I
United States=usa=us=america=united states of america;North America;1;Washington, D.C.=washington=dc=washington dc;333;9373;
Uruguay;South America;2;Montevideo;3.4;181;
Uzbekistan;Asia;3;Tashkent;36;447;L
Vanuatu;Oceania;4;Port Vila;0.33;12.2;I
Vatican City=vatican=holy see;Europe;3;Vatican City;0.0008;0.0005;L
Venezuela;South America;1;Caracas;28;916;
Vietnam;Asia;1;Hanoi;98;331;
Yemen;Asia;2;Sana'a;34;528;
Zambia;Africa;3;Lusaka;20;753;L
Zimbabwe;Africa;2;Harare;16;391;L`,
// state;how rare 1-4;capital;year it joined;people in millions (2020)
states:`Alabama;2;Montgomery;1819;5
Alaska;1;Juneau;1959;0.73
Arizona;1;Phoenix;1912;7.2
Arkansas;3;Little Rock;1836;3
California;1;Sacramento;1850;39.5
Colorado;2;Denver;1876;5.8
Connecticut;3;Hartford;1788;3.6
Delaware;3;Dover;1787;0.99
Florida;1;Tallahassee;1845;21.5
Georgia;1;Atlanta;1788;10.7
Hawaii;1;Honolulu;1959;1.5
Idaho;3;Boise;1890;1.8
Illinois;2;Springfield;1818;12.8
Indiana;3;Indianapolis;1816;6.8
Iowa;3;Des Moines;1846;3.2
Kansas;3;Topeka;1861;2.9
Kentucky;2;Frankfort;1792;4.5
Louisiana;2;Baton Rouge;1812;4.7
Maine;2;Augusta;1820;1.4
Maryland;3;Annapolis;1788;6.2
Massachusetts;2;Boston;1788;7
Michigan;2;Lansing;1837;10.1
Minnesota;2;Saint Paul=st paul;1858;5.7
Mississippi;2;Jackson;1817;3
Missouri;3;Jefferson City;1821;6.2
Montana;2;Helena;1889;1.1
Nebraska;3;Lincoln;1867;2
Nevada;1;Carson City;1864;3.1
New Hampshire;4;Concord;1788;1.4
New Jersey;1;Trenton;1787;9.3
New Mexico;2;Santa Fe;1912;2.1
New York;1;Albany;1788;20.2
North Carolina;2;Raleigh;1789;10.4
North Dakota;3;Bismarck;1889;0.78
Ohio;1;Columbus;1803;11.8
Oklahoma;3;Oklahoma City;1907;4
Oregon;2;Salem;1859;4.2
Pennsylvania;2;Harrisburg;1787;13
Rhode Island;4;Providence;1790;1.1
South Carolina;3;Columbia;1788;5.1
South Dakota;4;Pierre;1889;0.89
Tennessee;2;Nashville;1796;6.9
Texas;1;Austin;1845;29.1
Utah;2;Salt Lake City;1896;3.3
Vermont;4;Montpelier;1791;0.64
Virginia;2;Richmond;1788;8.6
Washington;1;Olympia;1889;7.7
West Virginia;4;Charleston;1863;1.8
Wisconsin;3;Madison;1848;5.9
Wyoming;4;Cheyenne;1890;0.58`,
// element;how rare 1-4, in order of atomic number
elements:`Hydrogen;1
Helium;1
Lithium;1
Beryllium;3
Boron;3
Carbon;1
Nitrogen;1
Oxygen;1
Fluorine;2
Neon;1
Sodium;1
Magnesium;1
Aluminum=aluminium;1
Silicon;2
Phosphorus;2
Sulfur=sulphur;2
Chlorine;1
Argon;2
Potassium;1
Calcium;1
Scandium;4
Titanium;1
Vanadium;4
Chromium;3
Manganese;3
Iron;1
Cobalt;2
Nickel;1
Copper;1
Zinc;1
Gallium;3
Germanium;4
Arsenic;2
Selenium;3
Bromine;3
Krypton;2
Rubidium;4
Strontium;4
Yttrium;4
Zirconium;4
Niobium;4
Molybdenum;4
Technetium;4
Ruthenium;4
Rhodium;3
Palladium;3
Silver;1
Cadmium;3
Indium;4
Tin;1
Antimony;4
Tellurium;4
Iodine;2
Xenon;2
Cesium=caesium;3
Barium;3
Lanthanum;4
Cerium;4
Praseodymium;4
Neodymium;4
Promethium;4
Samarium;4
Europium;4
Gadolinium;4
Terbium;4
Dysprosium;4
Holmium;4
Erbium;4
Thulium;4
Ytterbium;4
Lutetium;4
Hafnium;4
Tantalum;4
Tungsten=wolfram;2
Rhenium;4
Osmium;4
Iridium;3
Platinum;1
Gold;1
Mercury;1
Thallium;4
Lead;1
Bismuth;3
Polonium;3
Astatine;4
Radon;2
Francium;4
Radium;2
Actinium;4
Thorium;3
Protactinium;4
Uranium;1
Neptunium;3
Plutonium;1
Americium;3
Curium;4
Berkelium;4
Californium;4
Einsteinium;3
Fermium;4
Mendelevium;4
Nobelium;4
Lawrencium;4
Rutherfordium;4
Dubnium;4
Seaborgium;4
Bohrium;4
Hassium;4
Meitnerium;4
Darmstadtium;4
Roentgenium;4
Copernicium;4
Nihonium;4
Flerovium;4
Moscovium;4
Livermorium;4
Tennessine;4
Oganesson;4`,
// president;how rare 1-4;year they took office
presidents:`George Washington=washington;1;1789
John Adams=adams;2;1797
Thomas Jefferson=jefferson;1;1801
James Madison=madison;2;1809
James Monroe=monroe;3;1817
John Quincy Adams=quincy adams;3;1825
Andrew Jackson=jackson;2;1829
Martin Van Buren=van buren;4;1837
William Henry Harrison;4;1841
John Tyler=tyler;4;1841
James K. Polk=polk=james polk;4;1845
Zachary Taylor=taylor;4;1849
Millard Fillmore=fillmore;4;1850
Franklin Pierce=pierce;4;1853
James Buchanan=buchanan;4;1857
Abraham Lincoln=lincoln=abe lincoln;1;1861
Andrew Johnson;4;1865
Ulysses S. Grant=grant=ulysses grant;2;1869
Rutherford B. Hayes=hayes=rutherford hayes;4;1877
James A. Garfield=garfield=james garfield;3;1881
Chester A. Arthur=arthur=chester arthur;4;1881
Benjamin Harrison;4;1889
William McKinley=mckinley;3;1897
Theodore Roosevelt=teddy roosevelt;2;1901
William Howard Taft=taft=william taft;3;1909
Woodrow Wilson=wilson;2;1913
Warren G. Harding=harding=warren harding;4;1921
Calvin Coolidge=coolidge;3;1923
Herbert Hoover=hoover;3;1929
Franklin D. Roosevelt=roosevelt=fdr=franklin roosevelt=franklin delano roosevelt;1;1933
Harry S. Truman=truman=harry truman;2;1945
Dwight D. Eisenhower=eisenhower=dwight eisenhower=ike;2;1953
John F. Kennedy=jfk=kennedy=john kennedy;1;1961
Lyndon B. Johnson=lbj=lyndon johnson;2;1963
Richard Nixon=nixon;1;1969
Gerald Ford=ford;2;1974
Jimmy Carter=carter;2;1977
Ronald Reagan=reagan;1;1981
George H. W. Bush=george bush senior=george hw bush;2;1989
Bill Clinton=clinton;1;1993
George W. Bush=george bush=bush;1;2001
Barack Obama=obama;1;2009
Joe Biden=biden;1;2021`,
// prompt | common; less common; seldom; hardly anyone
lists:`Something you find in a kitchen | fork, spoon, knife, oven, fridge=refrigerator, stove, sink, plate, pan, pot, microwave, cup, bowl, toaster; blender, kettle, dishwasher, freezer, spatula, glass, mug, whisk, cutting board=chopping board, ladle, tongs, apron, table, cabinet=cupboard, faucet=tap, counter, dish, food, trash can=bin; grater, peeler, colander=strainer=sieve, rolling pin, can opener=tin opener, corkscrew, oven mitt=oven glove, measuring cup, coffee maker=coffee machine, air fryer, skillet=frying pan, wok, paper towel, slow cooker=crock pot, sponge, drawer, chopsticks, dish towel=tea towel, napkin, bottle opener, tupperware, aluminum foil=foil, baking sheet=cookie sheet, casserole dish; mandoline, zester, garlic press, mortar and pestle=mortar=pestle, melon baller, food processor, stand mixer=mixer, cleaver, ramekin, trivet, dutch oven, pastry brush, salad spinner, pizza cutter, potato masher=masher, meat thermometer=thermometer, basting brush=baster, waffle iron, pressure cooker=instant pot, rice cooker, nutcracker, cookie cutter, double boiler, spice rack, sous vide, kitchen timer=timer, funnel, icing bag=piping bag, extractor fan=range hood, bread bin=breadbox, steamer, griddle, roasting tin=roasting pan, muffin tin
A fruit | apple, banana, orange, strawberry, grape, mango, pineapple, watermelon, pear, peach, cherry, blueberry, lemon; kiwi, lime, raspberry, plum, melon, coconut, grapefruit, blackberry, cantaloupe, avocado, tomato, pomegranate, apricot, papaya; dragon fruit=pitaya, passion fruit, fig, date, nectarine, cranberry, guava, lychee=litchi, honeydew, tangerine, clementine, star fruit=carambola, mandarin, satsuma, cucumber, pumpkin, olive, raisin; persimmon, kumquat, durian, jackfruit, rambutan, quince, gooseberry, elderberry, mangosteen, plantain, boysenberry, mulberry, soursop, tamarind, blood orange, pomelo, currant=blackcurrant=redcurrant, breadfruit, ugli fruit, yuzu, longan, loquat, medlar, damson, acai, prickly pear, cherimoya, loganberry, tayberry, cloudberry, huckleberry, sapodilla, feijoa, ackee, crab apple, sloe, physalis, lingonberry, custard apple, tangelo, salak, bergamot, calamansi, pawpaw
A vegetable | carrot, broccoli, potato, onion, lettuce, spinach, cucumber, tomato, corn, pea, celery, pepper=bell pepper; cauliflower, cabbage, kale, asparagus, garlic, zucchini=courgette, eggplant=aubergine, green bean=string bean, sweet potato, beet=beetroot, radish, mushroom, squash, pumpkin, brussels sprout=sprout, turnip; artichoke, leek, okra, parsnip, bok choy=pak choi, arugula=rocket, butternut squash, chard=swiss chard, yam, ginger, chili=chili pepper, scallion=spring onion=green onion, shallot, collard greens=collard, edamame, jalapeno, snap pea=snow pea; rutabaga=swede, kohlrabi, fennel, jicama, celeriac=celery root, endive, radicchio, watercress, daikon, cassava=yuca, taro, romanesco, salsify, chayote, bamboo shoot, bean sprout, broccolini=tenderstem, escarole, napa cabbage, sorrel, tomatillo, water chestnut, lotus root, sunchoke=jerusalem artichoke, samphire, chicory, seaweed, mustard greens, cress, broccoli rabe=rapini, fava bean=broad bean, lima bean
A dog breed | labrador=lab=labrador retriever, golden retriever, german shepherd, poodle, bulldog, chihuahua, pug, husky=siberian husky, beagle; dachshund, rottweiler, boxer, great dane, pit bull, dalmatian, border collie, yorkshire terrier=yorkie, shih tzu, doberman=doberman pinscher, corgi, pomeranian, collie, french bulldog, cocker spaniel, greyhound; saint bernard=st bernard, maltese, australian shepherd, jack russell=jack russell terrier, mastiff, akita, boston terrier, bernese mountain dog, shiba inu, schnauzer, basset hound, chow chow=chow, bloodhound, malamute=alaskan malamute, whippet, bichon frise, pointer, irish setter=setter, springer spaniel, cavalier king charles spaniel=king charles spaniel, pekingese, old english sheepdog=sheepdog, cane corso, newfoundland; weimaraner, vizsla, basenji, samoyed, papillon, borzoi, afghan hound, saluki, great pyrenees, rhodesian ridgeback=ridgeback, shar pei, irish wolfhound=wolfhound, airedale=airedale terrier, bull terrier, west highland terrier=westie, scottish terrier=scottie, keeshond, leonberger, schipperke, affenpinscher, lhasa apso, havanese, italian greyhound, belgian malinois=malinois, puli, komondor, xoloitzcuintli=xolo, australian cattle dog=blue heeler, english setter, cairn terrier, bullmastiff, dogo argentino, lurcher, brittany, chinese crested, miniature pinscher, norfolk terrier, fox terrier, staffordshire bull terrier=staffie, kelpie, otterhound, deerhound, coonhound, foxhound, pharaoh hound, cockapoo, labradoodle, goldendoodle
A bird | eagle, robin, parrot, chicken, owl, crow, pigeon, duck, penguin, hawk, blue jay=jay, cardinal, seagull=gull, flamingo; swan, ostrich, peacock, turkey, goose, sparrow, hummingbird, woodpecker, raven, falcon, dove, vulture, pelican, toucan, canary, bald eagle, finch, stork; heron, emu, magpie, cockatoo, kingfisher, crane, albatross, puffin, parakeet=budgie=budgerigar, macaw, swallow, blackbird, rooster, quail, pheasant, roadrunner, buzzard, osprey, condor, kiwi, starling, wren, cuckoo, goldfinch, oriole, mockingbird, lovebird, cockatiel, chickadee; cassowary, kookaburra, ibis, egret, cormorant, grebe, loon, lark, thrush, nightingale, bluebird, partridge, grouse, kestrel, harrier, merlin, sandpiper, plover, avocet, bittern, spoonbill, hoopoe, hornbill, bee eater, lyrebird, secretary bird, shoebill, swift, martin, titmouse=tit=blue tit, nuthatch, warbler, waxwing, bunting, curlew, snipe, woodcock, tern, gannet, booby=blue footed booby, frigatebird, petrel, shearwater, coot, moorhen, rhea, jackdaw, rook, mynah=myna, kite, guinea fowl, tanager, grackle, cowbird, bobolink, whippoorwill, nightjar, lapwing, killdeer, junco, ptarmigan, capercaillie, wagtail, mallard, teal, sapsucker, flicker, phoebe, kingbird, catbird, thrasher, towhee, auk, skua, bustard
A sea creature | shark, whale, dolphin, octopus, fish, crab, jellyfish, lobster, seahorse, starfish=sea star, turtle=sea turtle, squid, clownfish; seal, stingray, eel, shrimp, blue whale, killer whale=orca, great white shark=great white, sea lion, walrus, tuna, salmon, pufferfish=blowfish, manta ray=ray, clam, oyster, swordfish, hammerhead shark=hammerhead, coral, sea urchin=urchin; narwhal, manatee, barracuda, humpback whale, sperm whale, porpoise, sea cucumber, sea anemone=anemone, scallop, mussel, cuttlefish, krill, plankton, whale shark, tiger shark, moray eel, angelfish, anglerfish, cod, marlin, beluga=beluga whale, sea otter=otter, sponge, giant squid, prawn, snail=sea snail, blue tang, penguin; nautilus, dugong, sea slug=nudibranch, lionfish, stonefish, sunfish=ocean sunfish=mola mola, barnacle, horseshoe crab, sea dragon=leafy sea dragon, mantis shrimp, hermit crab, conch, limpet, abalone, triggerfish, parrotfish, grouper, halibut, flounder, mackerel, herring, sardine, anchovy, remora, sawfish, coelacanth, isopod, sand dollar, blobfish, vampire squid, sea snake, marine iguana, minke whale, fin whale, right whale, gulper eel, electric ray, nurse shark, bull shark, mako shark=mako, goblin shark, lamprey, sturgeon, wrasse, goby, blenny, sea bass, snapper, mahi mahi, copepod, hagfish, tarpon, flying fish, periwinkle, whelk, cockle, sea spider, man o war=portuguese man o war
An animal with stripes, spots or patches | zebra, tiger, leopard, cheetah, giraffe, dalmatian, cow, panda=giant panda; skunk, ladybug=ladybird, jaguar, raccoon, bee=bumblebee=honeybee, hyena=spotted hyena, clownfish, lemur=ring tailed lemur, wasp, badger, cat; chipmunk, ocelot, okapi, bongo, tapir, orca=killer whale, fawn=deer, trout, snow leopard, penguin, whale shark, tiger shark, coral snake, king snake=kingsnake, salamander, hornet, monarch butterfly=butterfly, lynx, holstein, appaloosa, dog, horse; numbat, quoll, zorse, aardwolf, serval, genet, civet, kudu, nyala, eland, bobcat, clouded leopard, african wild dog=wild dog=painted dog, zebrafish, tasmanian devil, chital=axis deer, guineafowl=guinea fowl, spotted owl, leopard seal, leopard gecko, caracal, zorilla, colorado beetle=potato beetle, death's head hawkmoth, harp seal, angelfish, loon, quail, ladybird spider, leopard frog, tiger salamander, blue ringed octopus, garter snake, pallas cat, malayan tapir, ruffed lemur, warthog piglet=wild boar piglet, fossa, gila monster, trilobite beetle
A musical instrument | guitar, piano, drum=drums, violin, flute, trumpet, saxophone=sax, bass=bass guitar, clarinet, keyboard, cello; ukulele, harp, trombone, tuba, banjo, harmonica, recorder, triangle, viola, tambourine, xylophone, organ, accordion, electric guitar, oboe, cymbal, french horn; bagpipes, piccolo, bassoon, maracas, synthesizer=synth, double bass, mandolin, kazoo, bongo=bongos, lute, cowbell, sitar, gong, marimba, bugle, cornet, steel drum=steelpan, fiddle, harpsichord, castanets, snare drum=snare, bell, lyre; didgeridoo, theremin, glockenspiel, vibraphone, timpani=kettledrum, hurdy gurdy, concertina, euphonium, english horn=cor anglais, zither, dulcimer, balalaika, erhu, koto, shamisen, djembe, tabla, cajon, ocarina, pan flute=pan pipes, melodica, mellotron, celesta, kalimba=thumb piano, oud, bouzouki, flugelhorn, sousaphone, conga=congas, claves, guiro, woodblock, bodhran, tin whistle=penny whistle, contrabassoon, glass harmonica, autoharp, washboard, spoons, vuvuzela, shakuhachi, kora, sarod, tanpura, berimbau, alphorn, clavichord, lap steel=pedal steel, jaw harp=jews harp, taiko, mbira, shehnai, crumhorn, cuica
A sport in the Olympics | swimming, soccer=football, basketball, gymnastics, running=track=athletics=track and field, tennis, volleyball, skiing, hockey=ice hockey, figure skating, snowboarding; boxing, wrestling, cycling, diving, judo, fencing, archery, rowing, curling, bobsled=bobsleigh, golf, table tennis=ping pong, badminton, field hockey, skateboarding, surfing, speed skating, taekwondo, weightlifting, luge, long jump, high jump, pole vault, beach volleyball, marathon, javelin, water polo; handball, rugby=rugby sevens, triathlon, sailing, shooting, equestrian=horse riding=dressage=show jumping, skeleton, ski jumping, biathlon, cross country skiing, canoeing=canoe, kayaking=kayak, shot put, discus, hurdles, decathlon, sport climbing=climbing=rock climbing, bmx, breaking=breakdancing, baseball, softball, trampoline, slalom, relay; modern pentathlon=pentathlon, artistic swimming=synchronized swimming, steeplechase, nordic combined, freestyle skiing, short track=short track speed skating, race walking=walking, hammer throw=hammer, heptathlon, triple jump, keirin, omnium, madison, rhythmic gymnastics, moguls, giant slalom, super g, halfpipe, slopestyle, big air, windsurfing, kitesurfing=kiteboarding, pommel horse, skeet, epee, foil, sabre=saber, canoe slalom, eventing, vault, karate, lacrosse, cricket, squash, flag football, tug of war, ski mountaineering
Something at the beach | sand, water=ocean=sea, towel, umbrella=parasol, shell=seashell, sunscreen=sunblock=sun cream, wave=waves, seagull=gull, crab, bucket=pail; surfboard, lifeguard, sandcastle, swimsuit=bathing suit=bikini, sunglasses, ball=beach ball, chair=beach chair=deck chair, flip flops, cooler, volleyball, shovel=spade, palm tree, seaweed, fish, boat, rocks=rock, pier, dog, ice cream, people, hat=sun hat; boardwalk, frisbee, snorkel, jellyfish, starfish, dune=sand dune, driftwood, sandals, goggles, book, kite, boogie board=bodyboard, swim trunks=swimming trunks, picnic, bonfire, tide pool=rock pool, turtle, jet ski, tide, net=volleyball net, life jacket, lifeguard tower=lifeguard stand, buoy, hammock, sunburn, tent, sailboat, kayak; metal detector, message in a bottle, sea glass, lighthouse, sand flea, hermit crab, windbreak, paddleboard, sandpiper, anchor, dock, groyne, barnacle, sea foam=foam, clam, cliff, donkey, pebble=pebbles, shipwreck, flippers=fins, inner tube, beach hut=cabana, wetsuit, rip current=riptide, sand dollar, sandbar, flag, showers=shower, ice cream truck=ice cream van, sea turtle nest, shark net, whale, promenade
Something you might find in space | star, planet, moon, sun, asteroid, black hole, comet, galaxy, meteor=meteoroid, satellite, astronaut, mars, earth, saturn, jupiter; nebula, space station=iss=international space station, rocket, supernova, milky way, venus, mercury, neptune, uranus, pluto, constellation, dust, space shuttle, spaceship, telescope=hubble=hubble telescope, gas, alien; rover, dwarf planet, space junk=space debris=debris, neutron star, asteroid belt, solar wind, quasar, light, ice, hydrogen, helium, cosmonaut, probe=space probe, voyager, solar system, red giant, white dwarf, rings, wormhole, dark matter, titan, europa; pulsar, exoplanet, brown dwarf, magnetar, kuiper belt, oort cloud, cosmic ray=cosmic rays, gamma ray burst=gamma ray, radiation, globular cluster=star cluster, tesla=tesla roadster, ceres, eris, io, ganymede, callisto, enceladus, triton, phobos, deimos, james webb telescope=jwst=webb telescope, vacuum, antimatter, dark energy, accretion disk, neutrino, photon, plasma, golden record, protostar, heliosphere, makemake, haumea, sedna, charon, microwave background=cosmic microwave background, gravitational wave=gravity wave, lagrange point, magnetic field, red dwarf, trojan
A kind of cheese | cheddar, mozzarella, swiss, parmesan, american, blue cheese=blue, brie, cream cheese, feta, gouda, provolone, cottage cheese; pepper jack, ricotta, monterey jack, goat cheese=chevre, colby, string cheese, camembert, gruyere, havarti, muenster, colby jack; mascarpone, halloumi, asiago, gorgonzola, edam, stilton, emmental=emmentaler, roquefort, romano=pecorino romano=pecorino, manchego, cotija, burrata, paneer, queso fresco, velveeta, red leicester, fontina, limburger; wensleydale, jarlsberg, taleggio, grana padano, double gloucester=gloucester, reblochon, epoisses, boursin, cheshire, caerphilly, neufchatel, raclette, comte, port salut, munster, bel paese, oaxaca, queso blanco, cheese curds=curds, gjetost=brunost, cabrales, idiazabal, vacherin, saint nectaire, mimolette, morbier, stracciatella, scamorza, caciocavallo, quark, labneh, dolcelatte, lancashire, tilsit, livarot, pont leveque, langres, humboldt fog, saint agur, cantal, kasseri, kefalotyri, tete de moine, stracchino, dubliner, yarg=cornish yarg, stinking bishop, babybel, laughing cow
A pizza topping | pepperoni, cheese=mozzarella, mushroom, sausage, onion, olive=black olive, pepper=bell pepper=green pepper, pineapple, ham, bacon; chicken, tomato, spinach, basil, anchovy=anchovies, jalapeno, sauce=tomato sauce, garlic, ground beef=beef, meatball, feta, salami; artichoke, arugula=rocket, prosciutto, sun dried tomato, ricotta, parmesan, corn=sweetcorn, broccoli, eggplant=aubergine, oregano, bbq sauce=barbecue sauce, buffalo chicken, goat cheese, pesto, shrimp, green olive, banana pepper, red onion, steak, chorizo, tuna, zucchini=courgette, chili flakes=red pepper flakes; egg, caper=capers, truffle=truffle oil, nduja, fig, potato, pear, gorgonzola=blue cheese, burrata, clam, soppressata, capicola=capocollo, mortadella, pancetta, squid=calamari, kale, avocado, pickle, hot honey=honey, banana, kebab=doner, asparagus, leek, walnut, squid ink, paneer, duck, pulled pork, rosemary, balsamic glaze=balsamic, ranch, sauerkraut, mussel, crab, lobster, salmon=smoked salmon, caramelized onion, fennel, turkey, french fries=fries, mac and cheese, pepperoncini, roasted red pepper, gouda, provolone, giardiniera, speck, crawfish
An ice cream flavor | vanilla, chocolate, strawberry, mint chocolate chip=mint chip=mint, cookies and cream=oreo, cookie dough=chocolate chip cookie dough, rocky road, chocolate chip; butter pecan, neapolitan, coffee, pistachio, caramel=salted caramel, mango, cherry, birthday cake, rainbow sherbet=sherbet, bubble gum, coconut, peanut butter, moose tracks, cotton candy=candy floss, banana, raspberry, lemon; black cherry, green tea=matcha, rum raisin=rum and raisin, blueberry, cheesecake=strawberry cheesecake, french vanilla, fudge=fudge ripple, brownie=chocolate fudge brownie, superman, pumpkin=pumpkin pie, dulce de leche, black raspberry, hazelnut, peach, toffee, peppermint, half baked, praline=pralines and cream, cookie monster; spumoni, lavender, ube, honeycomb, red bean, black sesame, stracciatella, tutti frutti, maple walnut, cinnamon, earl grey, rose, tiger tail, eggnog, avocado, durian, licorice, olive oil, amaretto, gingerbread, taro, honey, cardamom, blue moon, malted milk, tiramisu, cherry garcia, phish food, chunky monkey, garlic, bacon, lychee, passion fruit, saffron, kulfi, blackberry, s'mores, butterscotch, zabaglione, ginger, lucuma, hokey pokey, fig, corn
A breakfast food | eggs=egg=scrambled eggs, bacon, pancake=pancakes, cereal, toast, waffle=waffles, sausage, oatmeal=porridge, bagel; french toast, yogurt, fruit, omelet=omelette, muffin, donut=doughnut, hash browns=hash brown, croissant, granola, ham, english muffin, biscuit=biscuits and gravy, breakfast burrito=burrito, orange juice, banana, coffee, milk; grits, eggs benedict, crepe=crepes, smoothie, avocado toast, cinnamon roll, danish, pop tart, toaster strudel, breakfast sandwich, fried egg=poached egg=boiled egg, muesli, jam=jelly, butter, syrup=maple syrup, cream cheese, home fries, baked beans=beans, scone, quiche, corned beef hash=hash, breakfast taco, acai bowl; huevos rancheros, shakshuka, black pudding, frittata, chilaquiles, congee, kippers=kipper, lox=smoked salmon, kedgeree, dosa, idli, marmalade, scrapple, spam, chia pudding, overnight oats, crumpet, dutch baby, johnnycake, pain au chocolat, monkey bread, coffee cake, turnover, strudel, natto, miso soup, vegemite, marmite, paratha, upma, bubble and squeak, white pudding, menudo, chicken and waffles, steak and eggs, beignet, banana bread, granola bar, cheese toast, foul=ful medames, pandesal, haggis
A kind of sandwich | blt, ham=ham and cheese, grilled cheese, peanut butter and jelly=pbj=pb and j=peanut butter, turkey, club, tuna, chicken=chicken salad, sub=hoagie=hero=grinder; reuben, egg salad=egg, philly cheesesteak=cheesesteak, meatball sub=meatball, pastrami, roast beef, italian, cuban=cubano, panini, sloppy joe, burger=hamburger, bologna, hot dog, french dip, cheese, wrap, breakfast; pulled pork, po boy, gyro, banh mi, lobster roll, ice cream, cucumber, steak, melt=tuna melt=patty melt, croque monsieur, bacon, salami, monte cristo, chicken parm=chicken parmesan, veggie, avocado, corned beef, fried chicken, open faced, submarine, fish; muffuletta, torta, croque madame, bacon egg and cheese, chip butty, fluffernutter, vada pav, smorrebrod, francesinha, medianoche, arepa, falafel, caprese, katsu sando=sando, egg and cress, choripan, shawarma, toastie, pit beef, beef on weck, elvis, bagel=bagel and lox, cheese and pickle, nutella, marmite, vegemite, bacon butty, ploughmans, coronation chicken, dagwood, tea, zapiekanka, brisket, porchetta, jibarito, primanti, crab cake, mortadella, prosciutto
A kind of pasta | spaghetti, macaroni=elbow, lasagna=lasagne, penne, fettuccine=fettucine, ravioli, linguine=linguini, bow tie=farfalle, rigatoni; angel hair=capellini, tortellini, rotini, shells=conchiglie, fusilli, ziti, gnocchi, orzo, egg noodles, alphabet=alphabet pasta; manicotti, cavatappi, orecchiette, vermicelli, tagliatelle, pappardelle, bucatini, cannelloni, couscous, tortelloni, wagon wheel=rotelle, ditalini; cavatelli, campanelle, gemelli, radiatori, mafalda=mafaldine, strozzapreti, trofie, garganelli, paccheri, casarecce, stelline, acini di pepe, agnolotti, pici, malloreddus, anelli, fregola, bigoli, perciatelle, calamarata, tagliolini, lumache, creste di gallo, maltagliati, cappelletti, chitarra, pastina, mezzelune, sorprese, tubetti, vesuvio, ruote
A color | red, blue, green, yellow, purple, orange, black, white, pink, brown; gray=grey, violet, indigo, gold, silver, turquoise, teal, maroon, magenta, cyan, navy=navy blue, tan, beige; lavender, crimson, scarlet, olive, lime, aqua, burgundy, peach, coral, cream, mauve, fuchsia, ivory, bronze, periwinkle, lilac, salmon, khaki, mint, plum, charcoal, sky blue, royal blue, emerald, hot pink, mustard, rust; chartreuse, vermilion, cerulean, puce, ochre=ocher, cobalt, sepia, umber=burnt umber, sienna=burnt sienna, taupe, azure, amber, aubergine, ecru, russet, celadon, ultramarine, viridian, mahogany, chestnut, sage, rose, ruby, sapphire, jade, copper, cerise, carmine, saffron, tangerine, apricot, champagne, slate, eggshell, heliotrope, wine, terracotta, persimmon, bisque, chocolate, coffee, claret, ebony, fawn, gamboge, alabaster, amaranth, verdigris, vantablack, tyrian purple, prussian blue, buff, amethyst, cinnabar, denim, eggplant, goldenrod, sable, aquamarine, auburn
A flower | rose, daisy, tulip, sunflower, lily, daffodil, orchid, dandelion, violet, carnation; lavender, iris, poppy, marigold, hydrangea, lilac, peony, chrysanthemum=mum, petunia, pansy, lotus, hibiscus, bluebell, snowdrop, buttercup; geranium, hyacinth, begonia, azalea, magnolia, gardenia, jasmine, zinnia, dahlia, forget me not, aster, crocus, snapdragon, baby's breath, morning glory, water lily, poinsettia, foxglove, rhododendron, honeysuckle, primrose, cherry blossom, chamomile, clover, camellia; freesia, gladiolus=gladiola, amaryllis, delphinium, anemone, ranunculus, larkspur, lupine=lupin, columbine, cosmos, impatiens, phlox, bougainvillea, hollyhock, sweet pea, lily of the valley, bird of paradise, black eyed susan, coneflower=echinacea, cornflower, nasturtium, verbena, yarrow, heather, edelweiss, thistle, fuchsia, protea, calla lily, tiger lily, bleeding heart, wisteria, plumeria=frangipani, hellebore, stock, statice, salvia, lantana, lobelia, periwinkle, oleander, passionflower, cyclamen, trillium, agapanthus, alstroemeria, gerbera, goldenrod, nigella, scabiosa, corpse flower, rafflesia, allium, astilbe, dianthus, portulaca, gypsophila, daylily, narcissus, cowslip, hosta, clematis, gentian, crown imperial=fritillary
A tree | oak, pine, maple, palm, birch, willow=weeping willow, apple, redwood, cherry; elm, cedar, spruce, fir, evergreen, ash, dogwood, sequoia, magnolia, christmas, orange, beech, walnut, cypress, poplar, sycamore; aspen, eucalyptus=gum, hickory, chestnut, mahogany, bonsai, banyan, juniper, holly, hemlock, lemon, pear, peach, coconut, olive, fig, bamboo, mangrove, pecan, douglas fir, cottonwood, hazel, joshua, rubber, japanese maple, plum, teak, baobab; alder, larch, yew, hawthorn, ginkgo, linden=lime, acacia, ebony, rowan=mountain ash, hornbeam, tamarack, sassafras, sweetgum, tulip, jacaranda, monkey puzzle, locust, catalpa, laurel=bay, cacao, almond, mango, avocado, banana, rosewood, balsa, sandalwood, kapok, dragon blood, buckeye=horse chestnut, elder, blackthorn, osage orange, bristlecone pine, mulberry, crepe myrtle, redbud, tupelo, basswood, plane, quince, whitebeam, medlar, neem, cork oak, hackberry, persimmon, pawpaw, serviceberry, arborvitae, cinnamon, date palm, tamarind, breadfruit
An insect | ant, bee=honeybee=bumblebee, fly=housefly, butterfly, mosquito, beetle, ladybug=ladybird, grasshopper, wasp, cockroach=roach, moth; dragonfly, cricket, hornet, praying mantis=mantis, firefly=lightning bug, flea, termite, gnat, caterpillar, stink bug, louse=lice, cicada, bed bug, stick insect=walking stick; locust, fruit fly, yellow jacket, june bug, aphid, earwig, horse fly, katydid, dung beetle, weevil, maggot, silverfish, water strider=pond skater, fire ant, monarch butterfly=monarch, midge, carpenter ant, scarab, damselfly, crane fly=daddy longlegs, blow fly, mayfly, lacewing; thrips, assassin bug, bombardier beetle, stag beetle, hercules beetle, rhinoceros beetle, goliath beetle, death watch beetle, tsetse fly, botfly, sawfly, leafhopper, froghopper=spittlebug, antlion, caddisfly, deer fly, sandfly, booklouse, leaf insect, boll weevil, cochineal, emerald ash borer, atlas moth, luna moth, hawkmoth, clothes moth, whitefly, shield bug, water boatman=backswimmer, giant water bug, click beetle, mealybug, bullet ant, army ant, leafcutter ant, mole cricket, weta, springtail, hoverfly, robber fly, lanternfly=spotted lanternfly, treehopper, kissing bug, stonefly, tiger beetle
A mammal found in Africa | lion, elephant, giraffe, zebra, hippo=hippopotamus, rhino=rhinoceros, cheetah, monkey, gorilla, leopard; hyena, gazelle, antelope, buffalo=water buffalo=cape buffalo, warthog, wildebeest=gnu, meerkat, camel, chimpanzee=chimp, baboon, impala, lemur, jackal; aardvark, mongoose, honey badger, okapi, springbok, oryx, kudu, porcupine, fennec fox=fennec, serval, caracal, wild dog=african wild dog, eland, pangolin, bonobo, bat, ape, goat, donkey, colobus monkey=colobus, mandrill, bushbaby=galago, hedgehog; gerenuk, bongo, duiker, dik dik, hyrax=rock hyrax, civet, genet, aardwolf, aye aye, fossa, gemsbok, hartebeest, klipspringer, nyala, sitatunga, steenbok, topi, waterbuck, bushbuck, zorilla, tenrec, naked mole rat, elephant shrew, springhare, bat eared fox, black footed cat, manatee, dugong, barbary macaque=macaque, gelada, vervet monkey=vervet, addax, sable antelope=sable, barbary sheep, golden mole, otter, dromedary, roan antelope, grysbok, potto, patas monkey, bushpig, ground squirrel, ibex, jerboa, blesbok, bontebok, giant pouched rat
An animal native to Australia | kangaroo, koala, wallaby, platypus, dingo, emu, wombat, tasmanian devil, crocodile=saltwater crocodile; kookaburra, echidna, possum, cockatoo, spider, snake, shark, bat=fruit bat=flying fox, cassowary, funnel web spider=funnel web, frog, parrot, redback=redback spider, box jellyfish, wallaroo, quokka; sugar glider, bandicoot, galah, budgerigar=budgie, frilled lizard=frill necked lizard, bilby, magpie, lyrebird, quoll, tiger snake, brown snake=eastern brown snake, taipan=inland taipan, blue ringed octopus, dugong, black swan, cockatiel, lorikeet=rainbow lorikeet, goanna; numbat, potoroo, bettong, thorny devil, kowari, cuscus, blue tongue skink=blue tongued skink, bowerbird, dunnart, antechinus, pademelon, euro, brolga, honeyeater, spotted quoll, water dragon, bearded dragon, sea dragon=leafy sea dragon, stonefish, cane toad, perentie, glider=greater glider, marsupial mole, bull ant=bulldog ant, huntsman spider=huntsman, wobbegong, barramundi, lungfish, death adder, corella, kelpie, hopping mouse, monjon, witchetty grub, green tree frog, currawong, noisy miner, mulgara, red bellied black snake, carpet python, tawny frogmouth, plains wanderer, phascogale, fairy wren
A reptile | snake, lizard, crocodile, alligator, turtle, gecko, iguana, komodo dragon, tortoise, chameleon; python, cobra, rattlesnake, anaconda, bearded dragon, skink, sea turtle, boa constrictor=boa, king cobra, viper, monitor lizard=monitor, dinosaur; gila monster, caiman, black mamba=mamba, garter snake, copperhead, snapping turtle, coral snake, corn snake, adder, cottonmouth=water moccasin, box turtle, leatherback=leatherback turtle, anole, galapagos tortoise=giant tortoise, sidewinder, horned lizard=horned toad, velociraptor, king snake; tuatara, gharial, basilisk, slow worm=slowworm, thorny devil, frilled lizard, blue tongue skink=blue tongued skink, taipan, sea snake, bushmaster, gaboon viper, puff adder, boomslang, terrapin, marine iguana, tegu, uromastyx, chuckwalla, hognose snake=hognose, milk snake, reticulated python, burmese python, ball python, leopard gecko, crested gecko, asp, krait, fer de lance, goanna, perentie, glass lizard, worm lizard=amphisbaenian, slider=red eared slider, hawksbill turtle=hawksbill, loggerhead=loggerhead turtle, grass snake, rat snake, tree boa, plesiosaur, pterodactyl, ichthyosaur, fence lizard, agama
A dinosaur | tyrannosaurus rex=t rex=trex=tyrannosaurus, triceratops, velociraptor=raptor, stegosaurus, brachiosaurus, pterodactyl=pteranodon; ankylosaurus, spinosaurus, brontosaurus, diplodocus, allosaurus, apatosaurus, iguanodon, parasaurolophus, utahraptor; dilophosaurus, pachycephalosaurus, megalosaurus, giganotosaurus, compsognathus, carnotaurus, protoceratops, archaeopteryx, deinonychus, gallimimus, argentinosaurus, oviraptor, coelophysis; therizinosaurus, styracosaurus, ceratosaurus, corythosaurus, baryonyx, maiasaura, edmontosaurus, hadrosaurus=hadrosaur, albertosaurus, troodon, plateosaurus, microraptor, camarasaurus, euoplocephalus, mamenchisaurus, titanosaurus=titanosaur, patagotitan, carcharodontosaurus, tarbosaurus, gorgosaurus, kentrosaurus, ouranosaurus, psittacosaurus, pentaceratops, eoraptor, herrerasaurus, scelidosaurus, hypsilophodon, sinosauropteryx, majungasaurus, suchomimus, struthiomimus, ornithomimus, dreadnoughtus, amargasaurus, dracorex, stygimoloch, chasmosaurus, lambeosaurus, nodosaurus, polacanthus, saltasaurus, cetiosaurus, yutyrannus, borealopelta, citipati, daspletosaurus, massospondylus, europasaurus, heterodontosaurus, tsintaosaurus, torosaurus, pachyrhinosaurus
A part of the body | head, arm, leg, hand, foot, eye, nose, ear, mouth, finger, toe, heart; knee, elbow, neck, shoulder, stomach=belly, brain, hair, back, chest, lung, tooth=teeth, tongue, skin, ankle, wrist, hip, thigh, lip, liver, kidney; chin, cheek, thumb, forehead, eyebrow, eyelash, shin, calf, heel, nail=fingernail, bone, muscle, spine, rib, palm, jaw, throat, bladder, belly button=navel, forearm, waist, blood, skull, intestine, knuckle, pancreas, big toe, bicep, eyelid, nostril; armpit, spleen, gallbladder, appendix, femur, clavicle=collarbone, patella=kneecap, sternum=breastbone, scapula=shoulder blade, esophagus, larynx, trachea=windpipe, tonsil=tonsils, uvula, achilles tendon, tendon, ligament, earlobe, philtrum, coccyx=tailbone, humerus, tibia, fibula, ulna, radius, pelvis, cochlea, eardrum, iris, retina, cornea, pupil, aorta, artery, vein, hamstring, quadriceps=quad, triceps, deltoid, nape, temple, instep, sole, arch, cuticle, thyroid, pituitary gland, colon, cartilage, diaphragm, adrenal gland, stapes=stirrup, hypothalamus, cerebellum, glute, epiglottis, pinky, gum, abdomen, torso, lymph node, bronchi
A job | doctor, teacher, nurse, police officer=policeman=cop, firefighter=fireman, lawyer, dentist, engineer, chef=cook; accountant, plumber, electrician, waiter=waitress=server, cashier, actor=actress, farmer, scientist, pilot, vet=veterinarian, janitor, mechanic, writer=author, artist, programmer=software engineer=developer, manager, construction worker=builder, carpenter, hairdresser=barber, judge, singer, musician, driver, secretary, mail carrier=postman=mailman; librarian, pharmacist, architect, surgeon, journalist=reporter, photographer, baker, butcher, soldier, flight attendant=stewardess, bus driver, truck driver, taxi driver, security guard, paramedic, therapist, psychologist, bartender, model, dancer, painter, astronaut, athlete, coach, banker, realtor=estate agent, babysitter=nanny, receptionist, tailor, fisherman, principal, lifeguard, detective, translator, president, politician, professor, designer=graphic designer, editor, comedian, optician, ceo; actuary, locksmith, glazier, blacksmith, sommelier, cartographer, archaeologist, paleontologist, beekeeper, taxidermist, undertaker=mortician, roofer, welder, stonemason=mason, chimney sweep, podiatrist, anesthesiologist, zookeeper, geologist, meteorologist, notary, auctioneer, curator, midwife, jockey, choreographer, dietitian=nutritionist, florist, gardener=landscaper, jeweler, lumberjack=logger, cobbler=shoemaker, upholsterer, barista, bricklayer, paralegal, economist, stockbroker, umpire=referee, statistician, sculptor, stuntman=stunt double, tattoo artist, magician, interpreter, crossing guard, park ranger, chiropractor, orthodontist, cardiologist, puppeteer, private investigator, cooper, falconer, air traffic controller, surveyor, lighthouse keeper, exterminator, copywriter, bailiff, farrier, thatcher, epidemiologist, diplomat, spy, ice cream man, court reporter, voice actor, miner, sailor, monk, priest, clown
A piece of clothing | shirt, pants=trousers, socks=sock, shoes=shoe, hat, dress, jacket, skirt, shorts, underwear, jeans, t shirt=tee shirt, sweater=jumper; coat, bra, tie, scarf, gloves=glove, belt, hoodie, boots=boot, suit, sweatshirt, blouse, pajamas=pyjamas, leggings, tank top, sweatpants, vest, sandals; cardigan, tights, polo shirt=polo, turtleneck, mittens, blazer, robe=bathrobe, swimsuit=bathing suit, bikini, slippers, tuxedo=tux, raincoat, beanie, cap=baseball cap, overalls, boxers, jumpsuit, crop top, pantyhose, trench coat, poncho, kimono, bow tie, gown, flannel, slacks, corset, windbreaker, khakis, earmuffs; kilt, sari, sarong, cravat, cummerbund, romper, onesie, culottes, capris, chinos, corduroys, waistcoat, parka, anorak, peacoat, duster, bolero, shawl, stole, toga, tutu, leotard, camisole=cami, negligee, petticoat, garter, spats, suspenders=braces, leg warmers, dungarees, jodhpurs, breeches, pantaloons, bloomers, girdle, tunic, caftan=kaftan, dashiki, cheongsam=qipao, hanbok, lederhosen, dirndl, cape, cloak, balaclava, bandana, beret, fedora, sombrero, turban, hijab, burqa, veil, bib, apron, dickey, ascot, bodysuit, muumuu, shrug, gilet, pinafore, thong, stockings, tabard, doublet, obi, serape, slip, boiler suit, wetsuit
Something you find in an office | desk, computer, chair, pen, paper, stapler, printer, phone=telephone, pencil, paper clip=paperclip; keyboard, copier=photocopier, folder, monitor, mouse, laptop, lamp, filing cabinet=file cabinet, calendar, sticky notes=post it=post its, calculator, notebook, scissors, tape, coffee machine=coffee maker=coffee, trash can=wastebasket=bin, boss, cubicle, water cooler, whiteboard; binder, eraser, envelope, fax machine, highlighter, hole punch, clock, ruler, shredder=paper shredder, clipboard, stamp, file, marker, plant, projector, bookshelf, meeting room=conference room, window, conference table, rubber band=elastic band, staples, headset, push pin=thumbtack, secretary, server, mug, router, cabinet, business card; staple remover, rolodex, letter opener, laminator, paperweight, in tray=inbox, lanyard, id badge=name tag, white out=correction fluid=tipp ex, desk toy=stress ball, guillotine=paper cutter, ink cartridge=toner=ink, extension cord=power strip, webcam, docking station, intern, coat rack, bulletin board=corkboard=notice board, planner, magazine rack, pencil sharpener, glue stick, index card, break room=kitchen, microwave, label maker, carpet, fluorescent light, ceiling tile, mousepad, first aid kit, fire extinguisher, elevator, receptionist, vending machine, wrist rest, dry erase marker, suggestion box, letterhead, easel, footrest, scanner, pigeonhole, blinds, time clock
Something you pack for a camping trip | tent, sleeping bag, food, flashlight=torch, water=water bottle, matches=lighter, clothes, bug spray=insect repellent, marshmallows, lantern; backpack, cooler, pillow, blanket, first aid kit, firewood=wood, knife=pocket knife=swiss army knife, map, compass, sunscreen, chair=camping chair, hiking boots=boots, toilet paper, rope, socks, jacket, toothbrush, batteries, fishing rod=fishing pole; camping stove=stove, air mattress=sleeping pad, tarp, headlamp, whistle, hammock, axe=hatchet, raincoat=poncho, chocolate, graham crackers, hot dogs, hat, pot=pan=frying pan, phone, bear spray, tent pegs=stakes, utensils=fork=spoon, soap, towel, camera, can opener, binoculars, underwear, trash bags, cards=deck of cards, walking stick=hiking poles, sunglasses, coffee, plates, kindling, bandages; water filter=water purifier, bear canister, mallet, multi tool, duct tape, paracord, carabiner, portable charger=power bank, wet wipes, guitar, trowel, dutch oven, kettle, fire starter=flint, emergency blanket, mosquito net, thermos=flask, moisture wicking shirt, gps, radio, long johns=thermals, field guide, trail mix, folding table, gloves, beanie, book, aluminum foil, skewers, propane, cot, ground sheet, bungee cord, lip balm, tea towel, dry bag, camp shower, allergy medicine, ear plugs, repair kit, clothesline, jerky, telescope, canoe, playing cards, hand sanitizer
A card game | poker, go fish, war, solitaire=patience, uno, blackjack=twenty one, old maid, crazy eights, rummy=gin rummy=gin; spades, hearts, bridge, speed, snap, slapjack, spoons, bullshit=bs=cheat, texas hold em=hold em, euchre, cribbage, spit, baccarat; canasta, pinochle, kings, egyptian rat screw, magic the gathering=magic, pokemon, president=asshole, whist, phase 10=phase ten, skip bo, golf, exploding kittens, cards against humanity, yu gi oh, apples to apples, spider solitaire, freecell, i doubt it; pitch, tonk, bourre, sheepshead, skat, pai gow, faro, klondike, piquet, bezique, ecarte, oh hell, big two, tien len, durak, scopa, briscola, tichu, nerts, rook, mille bornes, set, love letter, sevens=fan tan, three card monte, red dog, conquian, bid whist, hand and foot, continental rummy, beggar my neighbour, happy families, racing demon, pontoon, brag, newmarket, tarot, tute, belote, ombre, dominion, hearthstone, pyramid, memory=concentration, pit, flinch, let it ride, omaha, five card draw, seven card stud, lansquenet, casino=cassino, truco, mau mau, authors
A board game | monopoly, scrabble, chess, checkers=draughts, clue=cluedo, sorry, candy land, life=game of life, risk, trouble; battleship, connect four=connect 4, chutes and ladders=snakes and ladders, operation, catan=settlers of catan, ticket to ride, trivial pursuit, backgammon, guess who, jenga, yahtzee, pictionary, mouse trap, stratego, scattergories, twister; chinese checkers, pandemic, boggle, parcheesi, hungry hungry hippos, othello=reversi, go, cranium, taboo, carcassonne, dungeons and dragons=dnd, codenames, mancala, ludo, rummikub, dominoes=domino, balderdash, axis and allies, mastermind, ouija=ouija board, betrayal at house on the hill, qwirkle, blokus, azul, wingspan, splendor, perfection; agricola, terraforming mars, gloomhaven, scythe, puerto rico, diplomacy, acquire, dominion, power grid, kingdomino, patchwork, hive, abalone, quoridor, seven wonders=7 wonders, small world, arkham horror, mahjong, shogi, senet, nine mens morris, hex, tigris and euphrates, twilight imperium, brass birmingham=brass, root, everdell, cascadia, forbidden island, sagrada, tsuro, takenoko, sequence, aggravation, mall madness, dream phone, hero quest=heroquest, escape from colditz, sherlock holmes consulting detective, labyrinth, king of tokyo, concordia, stone age, the resistance=resistance, tikal, santorini, ra, spirit island, dixit, careers, payday, upwords, tic tac toe, go for broke, bananagrams, pachisi, shut the box, camel up, five tribes
A Disney animated movie | the lion king=lion king, frozen, cinderella, snow white=snow white and the seven dwarfs, aladdin, the little mermaid=little mermaid, beauty and the beast, moana, bambi, dumbo, toy story, finding nemo; pinocchio, peter pan, mulan, tangled, sleeping beauty, pocahontas, encanto, zootopia, lilo and stitch, up, cars, tarzan, hercules, the jungle book=jungle book, 101 dalmatians=one hundred and one dalmatians, alice in wonderland, the princess and the frog=princess and the frog, inside out, coco, monsters inc, the incredibles=incredibles, frozen 2=frozen ii, ratatouille, wall e; robin hood, the aristocats=aristocats, lady and the tramp, big hero 6, fantasia, wreck it ralph, the fox and the hound=fox and the hound, the hunchback of notre dame=hunchback of notre dame, the emperor's new groove=emperor's new groove, bolt, brother bear, the sword in the stone=sword in the stone, winnie the pooh, a bug's life, brave, soul, turning red, wish, moana 2, finding dory, raya and the last dragon=raya, zootopia 2; the great mouse detective=great mouse detective, the black cauldron=black cauldron, oliver and company, the rescuers=rescuers, the rescuers down under=rescuers down under, atlantis=atlantis the lost empire, treasure planet, home on the range, chicken little, meet the robinsons, dinosaur, saludos amigos, the three caballeros=three caballeros, make mine music, fun and fancy free, melody time, the adventures of ichabod and mr toad=ichabod and mr toad, fantasia 2000, strange world, ralph breaks the internet, the many adventures of winnie the pooh, onward, luca, elemental, lightyear, the good dinosaur=good dinosaur, a goofy movie=goofy movie, ducktales the movie, elio, monsters university
A Harry Potter character | harry potter=harry, ron weasley=ron, hermione granger=hermione, dumbledore=albus dumbledore, voldemort=lord voldemort=tom riddle, snape=severus snape, hagrid=rubeus hagrid, draco malfoy=draco=malfoy, dobby; sirius black=sirius, ginny weasley=ginny, neville longbottom=neville, luna lovegood=luna, mcgonagall=minerva mcgonagall=professor mcgonagall, bellatrix lestrange=bellatrix, hedwig, fred weasley=fred, george weasley=george, lupin=remus lupin, lucius malfoy=lucius, umbridge=dolores umbridge, cedric diggory=cedric, moaning myrtle=myrtle; dudley dursley=dudley, vernon dursley=vernon, petunia dursley=petunia, cho chang=cho, molly weasley=molly, arthur weasley=arthur, percy weasley=percy, bill weasley=bill, charlie weasley=charlie, crabbe=vincent crabbe, goyle=gregory goyle, mad eye moody=moody=alastor moody, tonks=nymphadora tonks, gilderoy lockhart=lockhart, quirrell=professor quirrell, trelawney=sybill trelawney, flitwick=filius flitwick, lily potter=lily, james potter=james, peter pettigrew=wormtail=pettigrew, viktor krum=krum, fleur delacour=fleur, filch=argus filch, nearly headless nick, buckbeak, crookshanks, kreacher, fawkes, scabbers, seamus finnigan=seamus, dean thomas=dean, grindelwald=gellert grindelwald, slughorn=horace slughorn, cornelius fudge=fudge, ollivander=garrick ollivander, rita skeeter, narcissa malfoy=narcissa, nagini, sprout=pomona sprout; lavender brown=lavender, parvati patil=parvati, padma patil=padma, lee jordan, oliver wood=wood, colin creevey, pansy parkinson, blaise zabini, madam hooch=hooch, madam pomfrey=pomfrey, peeves, fluffy, fang, aragog, norbert, winky, mundungus fletcher=mundungus, kingsley shacklebolt=kingsley, rufus scrimgeour=scrimgeour, barty crouch=barty crouch jr, ludo bagman, madame maxime=olympe maxime, igor karkaroff=karkaroff, helena ravenclaw=grey lady, bloody baron, godric gryffindor, salazar slytherin, rowena ravenclaw, helga hufflepuff, regulus black=regulus, aberforth dumbledore=aberforth, ariana dumbledore=ariana, xenophilius lovegood, griphook, fenrir greyback, dolohov, angelina johnson, katie bell, cormac mclaggen, justin finch fletchley, ernie macmillan, hannah abbott, susan bones, amelia bones, bathilda bagshot, arabella figg=mrs figg, nicolas flamel=nicholas flamel, professor binns=binns, stan shunpike, trevor, errol, pigwidgeon, mrs norris, bane, firenze, grawp, marge dursley=aunt marge, madam rosmerta=rosmerta, teddy lupin, albus severus potter, scorpius malfoy, yaxley
A Marvel superhero or villain | iron man=tony stark, spider man=peter parker, captain america=steve rogers, hulk=bruce banner, thor, black widow=natasha romanoff, thanos, wolverine=logan, loki, black panther; hawkeye, deadpool, ant man, doctor strange, scarlet witch=wanda, venom, magneto, captain marvel, groot, star lord, green goblin, vision, professor x=charles xavier, storm, rocket raccoon=rocket, cyclops, gamora, falcon, winter soldier=bucky; daredevil, punisher, ultron, doctor octopus=doc ock, silver surfer, mystique, rogue, jean grey=phoenix, gambit, beast, human torch, the thing=thing, mister fantastic, invisible woman, doctor doom, nick fury, war machine, drax, mantis, nebula, wasp, quicksilver, shang chi, moon knight, ghost rider, blade, sandman, lizard, red skull, galactus, hela, kang, miles morales, carnage, iceman, nightcrawler, luke cage, jessica jones, elektra, iron fist, she hulk, ms marvel, killmonger, mysterio, vulture; cable, colossus, juggernaut, sabretooth, dormammu, ronan, yondu, crossbones, taskmaster, us agent, agatha harkness=agatha, shocker, rhino, electro, kraven=kraven the hunter, hobgoblin, black cat, morbius, namor, squirrel girl, howard the duck, adam warlock, ego, the collector=collector, sentry, apocalypse, mister sinister, dazzler, jubilee, psylocke, bishop, havok, polaris, banshee, angel, kitty pryde=shadowcat, emma frost, kingpin, bullseye, okoye, shuri, wong, sersi, medusa, black bolt, nova, quake, valkyrie, heimdall, whiplash, mandarin, abomination, modok, baron zemo=zemo, spider gwen=ghost spider, silk, wonder man, hercules, tigra, domino, negasonic teenage warhead, blob, toad, pyro, beta ray bill, man thing, werewolf by night, echo, ironheart, kate bishop, yelena belova
A Pokémon | pikachu, charizard, squirtle, bulbasaur, charmander, mewtwo, eevee, jigglypuff, snorlax, mew; meowth, gengar, blastoise, psyduck, magikarp, gyarados, venusaur, lucario, raichu, dragonite, ditto, togepi, arceus, rayquaza, greninja; vulpix, onix, geodude, charmeleon, wartortle, ivysaur, growlithe, arcanine, ponyta, rapidash, slowpoke, machamp, alakazam, abra, kadabra, haunter, gastly, cubone, chansey, lapras, vaporeon, jolteon, flareon, umbreon, espeon, sylveon, glaceon, leafeon, articuno, zapdos, moltres, lugia, ho oh, suicune, entei, raikou, celebi, mudkip, torchic, treecko, chikorita, cyndaquil, totodile, piplup, chimchar, turtwig, garchomp, gardevoir, kyogre, groudon, dialga, palkia, giratina, caterpie, butterfree, weedle, pidgey, pidgeot, rattata, ekans, clefairy, oddish, diglett, zubat, wobbuffet, scyther, tyranitar, bidoof, rowlet, mimikyu, scorbunny, sobble, grookey, sprigatito, fuecoco, quaxly; beedrill, raticate, spearow, fearow, arbok, sandshrew, sandslash, nidoran, nidoking, nidoqueen, clefable, ninetales, wigglytuff, golbat, gloom, vileplume, paras, parasect, venonat, venomoth, dugtrio, persian, golduck, mankey, primeape, poliwag, poliwhirl, poliwrath, machop, machoke, bellsprout, weepinbell, victreebel, tentacool, tentacruel, graveler, golem, slowbro, magnemite, magneton, farfetchd, doduo, dodrio, seel, dewgong, grimer, muk, shellder, cloyster, drowzee, hypno, krabby, kingler, voltorb, electrode, exeggcute, exeggutor, marowak, hitmonlee, hitmonchan, lickitung, koffing, weezing, rhyhorn, rhydon, tangela, kangaskhan, horsea, seadra, goldeen, seaking, staryu, starmie, mr mime, jynx, electabuzz, magmar, pinsir, tauros, porygon, omanyte, omastar, kabuto, kabutops, aerodactyl, dratini, dragonair, hoothoot, noctowl, ledyba, spinarak, crobat, pichu, cleffa, igglybuff, togetic, natu, xatu, mareep, flaaffy, ampharos, marill, sudowoodo, hoppip, aipom, sunkern, wooper, quagsire, murkrow, misdreavus, unown, girafarig, pineco, dunsparce, gligar, steelix, snubbull, qwilfish, shuckle, heracross, sneasel, teddiursa, ursaring, slugma, swinub, corsola, remoraid, delibird, mantine, skarmory, houndour, houndoom, kingdra, donphan, stantler, smeargle, miltank, blissey, larvitar, blaziken, swampert, sceptile, ralts, sableye, mawile, aggron, manectric, wailord, torkoal, spinda, trapinch, flygon, altaria, zangoose, seviper, milotic, castform, kecleon, absol, metagross, latias, latios, jirachi, deoxys, infernape, empoleon, torterra, luxray, roserade, drifloon, lopunny, spiritomb, munchlax, riolu, abomasnow, weavile, togekiss, darkrai, shaymin, snivy, tepig, oshawott, zoroark, chandelure, reshiram, zekrom, froakie, fennekin, chespin, goomy, litten, popplio, incineroar, decidueye, dragapult, corviknight, toxtricity, cinderace, eternatus, zacian, tinkaton
A car brand | toyota, ford, honda, chevrolet=chevy, bmw, tesla, mercedes=mercedes benz, nissan, audi, ferrari, lamborghini; hyundai, kia, volkswagen=vw, jeep, dodge, subaru, lexus, porsche, mazda, volvo, cadillac, gmc, jaguar, buick, acura, bentley, rolls royce; mitsubishi, land rover, infiniti, chrysler, bugatti, maserati, mini=mini cooper, fiat, lincoln, ram, aston martin, mclaren, pontiac, suzuki, peugeot, renault, rivian, alfa romeo, saab, oldsmobile, genesis, hummer, smart, saturn, citroen; lotus, skoda, seat, koenigsegg, pagani, lucid, polestar, isuzu, daewoo, daihatsu, dacia, opel, vauxhall, plymouth, delorean, mercury, lancia, scion, byd, geely, nio, maybach, studebaker, packard, amc, triumph, mg, morgan, lada, trabant, tata, mahindra, cupra, ds, abarth, fisker, geo, eagle, datsun, holden, rover, ssangyong, great wall, chery, proton, reliant, austin, morris, hillman, duesenberg, hudson, nash, tucker, caterham, ariel, rimac, vinfast, saleen, wartburg, bristol, alpine, de tomaso, spyker, tvr, noble
A Greek god or goddess | zeus, poseidon, hades, athena, aphrodite, apollo, ares, hera; artemis, hermes, dionysus, demeter, hephaestus, eros, nike, persephone, gaia, kronos=cronus=cronos, hestia; pan, helios, iris, uranus=ouranos, atlas, eris, nemesis, hecate=hekate, prometheus, morpheus, hypnos, thanatos, rhea, chronos, selene, eos, hebe, tyche, triton; aether, erebus, nyx, hemera, pontus, oceanus, tethys, hyperion, themis, mnemosyne, metis, leto, phoebe, coeus, crius, iapetus, theia, asclepius, hygieia, boreas, zephyrus=zephyr, notus, eurus, aeolus, proteus, nereus, thetis, amphitrite, phobos, deimos, ganymede, harmonia, enyo, momus, priapus, styx, dike, astraea, eirene, aglaea, clio, calliope, urania, terpsichore, thalia, melpomene, erato, euterpe, polyhymnia, clotho, lachesis, atropos, plutus, epimetheus, heracles, peitho, hymen, tartarus, charon, pandia, dione
A language | english, spanish, french, german, chinese=mandarin, italian, japanese, russian, portuguese, arabic, korean; hindi, latin, greek, dutch, swedish, polish, turkish, vietnamese, norwegian, danish, hebrew, irish=gaelic, thai, finnish, cantonese, swahili, farsi=persian; hungarian, czech, romanian, ukrainian, tagalog=filipino, urdu, bengali=bangla, punjabi, tamil, icelandic, welsh, indonesian, croatian, serbian, bulgarian, afrikaans, malay, zulu, albanian, yiddish, american sign language=asl=sign language, haitian creole=creole, armenian, hawaiian, catalan, navajo, cherokee, samoan, telugu; basque, esperanto, estonian, latvian, lithuanian, slovak, slovenian, macedonian, bosnian, georgian, azerbaijani=azeri, kazakh, uzbek, turkmen, kyrgyz, tajik, mongolian, tibetan, nepali, sinhala=sinhalese, burmese, khmer, lao, javanese, sundanese, malayalam, kannada, gujarati, marathi, odia=oriya, assamese, kashmiri, sindhi, pashto, dari, kurdish, amharic, tigrinya, oromo, somali, hausa, yoruba, igbo, fula=fulani, wolof, twi, akan, xhosa, sotho=sesotho, tswana, shona, chichewa=nyanja, kinyarwanda, lingala, malagasy, maltese, luxembourgish, faroese, scottish gaelic, breton, cornish, manx, frisian, galician, occitan, corsican, sardinian, sicilian, romansh, romani, belarusian, tatar, chechen, maori, tongan, fijian, tahitian, quechua, guarani, aymara, nahuatl, mayan, inuktitut, cree, ojibwe, sanskrit, aramaic, coptic, old norse, old english, klingon, elvish=quenya=sindarin, dothraki, hmong, cebuano, ilocano, uyghur, papiamento, tok pisin, bislama, sami, morse code
A shape | circle, square, triangle, rectangle, oval, star, diamond, heart, hexagon, pentagon, octagon; trapezoid=trapezium, cube, rhombus, sphere, cylinder, cone, pyramid, parallelogram, crescent; ellipse, heptagon=septagon, decagon, nonagon, prism, semicircle, kite, cross, quadrilateral, polygon, arrow, line, rectangular prism=cuboid; dodecagon, torus, tetrahedron, octahedron, dodecahedron, icosahedron, hemisphere, spiral, helix, ring, ovoid, pentagram, hexagram, teardrop, trefoil, scalene triangle, isosceles triangle, equilateral triangle, right triangle, chevron, lens, squircle, stadium, annulus, hendecagon=undecagon, icosagon, frustum, ellipsoid, parabola, cardioid, lune, sector, reuleaux triangle, mobius strip, tesseract, hypercube, polyhedron, arc, wedge, bell curve, triskelion, lozenge, quatrefoil, spheroid, hyperboloid, infinity=lemniscate, wave, pentomino, rhomboid
A dance | ballet, salsa, tango, hip hop, waltz, tap=tap dance, breakdance=breakdancing, line dance=line dancing, swing, macarena, jazz; ballroom, foxtrot, square dance, cha cha=cha cha cha, rumba, moonwalk, polka, twist, disco, belly dance=belly dancing, flamenco, samba, electric slide, floss, limbo, robot, chicken dance; charleston, jive, hula, irish dance=irish step dance=riverdance=irish dancing, quickstep, two step, conga, mambo, lindy hop, twerk=twerking, paso doble, merengue, bachata, contemporary=modern, cupid shuffle, can can, jitterbug, clogging, pole dance=pole dancing, the worm=worm, dougie, hokey pokey=hokey cokey, reggaeton, bhangra, nae nae, renegade, ymca, lambada, dab, cha cha slide, mosh, gangnam style, running man, zumba; bossa nova, minuet, mazurka, gavotte, jig, reel, highland fling, morris dance=morris dancing, bolero, cumbia, kathak, bharatanatyam, odissi, capoeira, krump=krumping, popping, locking, vogue=voguing, butoh, haka, hora, sirtaki, dabke, tarantella, sevillanas, fandango, galliard, pavane, quadrille, allemande, cotillion, contra dance, black bottom, mashed potato, watusi, hustle, bunny hop, bus stop, boogaloo, turkey trot, kizomba, zouk, forro, frevo, kuduro, garba, lion dance, sword dance, maypole dance=maypole, hopak, kalinka, csardas, viennese waltz, eightsome reel, joropo, shuffle, tecktonik, carioca, sarabande, rigadoon
Something with wheels | car, bike=bicycle, truck=lorry, bus, train, skateboard, motorcycle=motorbike, scooter, wagon, van, tricycle=trike, wheelchair; roller skates=roller skate, stroller=pram=baby carriage, shopping cart=shopping trolley, suitcase=luggage, tractor, plane=airplane, wheelbarrow, unicycle, rollerblades, toy car=hot wheels, chair=office chair, golf cart, trailer, cart, taxi=cab, ambulance, fire truck=fire engine, lawn mower=lawnmower, go kart; carriage, limousine=limo, rv=camper=motorhome, moped, heelys, atv=quad bike=four wheeler, segway, tram=streetcar=trolley, dolly, forklift, police car, bulldozer, chariot, garbage truck, stagecoach, race car, roller coaster, ferris wheel, helicopter, vacuum=vacuum cleaner, trash can=wheelie bin, gurney=stretcher, walker, longboard, luggage cart, subway, pickup truck, dump truck, minivan; rickshaw, penny farthing, combine harvester=combine, cannon, tank, steamroller, mars rover=rover, hand truck, tea trolley=drinks trolley, office cabinet, mobility scooter, sidecar, tandem=tandem bike, covered wagon, clock, watch, hamster wheel, pizza cutter, casters, soapbox car=soapbox derby car, hearse, balance bike, cement mixer, crane, semi truck=semi, snow plow, tuk tuk, pullback toy, handcar, conveyor, pulley, creeper, skates, bumper car, monster truck, hay wagon, plow, recumbent bike, zamboni, cable car, boat trailer, dune buggy, hot dog cart, food truck, printer, gearbox, milk float, pushcart
Something cold | ice, snow, ice cream, freezer, refrigerator=fridge, winter, antarctica, popsicle=ice lolly, water, ice cube, north pole, arctic=the arctic, alaska; iceberg, snowman, drink, glacier, soda, snowball, slushie=slush, hail, igloo, south pole, beer, penguin, russia, canada, iced tea, iced coffee, metal, frost, milkshake, wind, snowflake, milk; liquid nitrogen, dry ice, polar bear, icicle, ice pack, sleet, smoothie, siberia, greenland, iceland, space=outer space, pluto, frozen food, air conditioning=air conditioner=ac, sorbet, gelato, frozen yogurt, blizzard, ice rink=skating rink, lemonade, shoulder=cold shoulder, juice, salad, ocean, january, december, frappuccino, ice water, neptune, night, feet; gazpacho, permafrost, helium=liquid helium, absolute zero, mount everest, everest, sushi, leftovers, heart, blood, corpse=dead body, tile floor=bathroom floor, toilet seat, metal pole, stethoscope, cellar=basement, cave, avalanche, tundra, snow cone, shaved ice, champagne, cucumber, dog's nose, walk in freezer, comet, uranus, oort cloud, marble, plunge pool=ice bath, morgue, supermarket aisle, war=cold war, fish, reptile, front=cold front, brew=cold brew, cream=cold cream, vichyssoise, oxygen=liquid oxygen, superconductor, freon, gin and tonic, margarita, sno cone, coleslaw
Something round | ball, circle, wheel, orange, sun, moon, earth, globe, plate, coin, basketball, pizza, tire, clock; ring, planet, cookie, apple, grape, donut=doughnut, baseball, marble, button, frisbee, bubble, eye, bowling ball, balloon, watch, pie, head, soccer ball, tennis ball, golf ball, table, cd, record, pancake, steering wheel, hula hoop, bowl, watermelon, egg, pea; bagel, bracelet, pumpkin, cherry, blueberry, pearl, lollipop, cup, can, lid, ferris wheel, snow globe, planet earth, coaster, disco ball, melon, meatball, lens, bead, peach, tortilla, wreath, sphere, drum, pill, manhole cover=manhole, penny, quarter, tomato, onion, burger, medal, crown, cake, full stop=period=dot, polka dot, eyeball, compass, pokeball, stop light; poker chip, checker, petri dish, dartboard, gong, cymbal, halo, porthole, crystal ball, wheel of cheese, roundabout, sundial, snowball, gumball, jawbreaker, ladybug, washer, bearing=ball bearing, puck=hockey puck, vinyl, camembert, brussels sprout, cannonball, atom, cell, ball of yarn, monocle, trampoline, discus, communion wafer, crop circle, stonehenge, colosseum, roulette wheel, turntable, lily pad, tree trunk, iris, pupil, doorknob, thumbtack, wheel of fortune, falafel, truffle, radish, dome, yoga ball=exercise ball, cheerio, spaghettio, black hole, camera lens, crumpet, quiche, tambourine, trivet, beach ball, hot tub, life preserver=life ring, eclipse
Something you do at bedtime or while asleep | sleep, dream, snore, brush teeth=brush your teeth=brush my teeth, read=read a book, pray, watch tv=watch television, shower=take a shower; sleepwalk, bath=take a bath, talk=sleep talk=sleeptalk, roll over, put on pajamas=change clothes, set an alarm=set alarm, wash face=wash your face, cuddle, close your eyes=close eyes, breathe, drool, turn off the light=turn off lights=turn off the lights, scroll=use phone=scroll on phone, toss and turn=toss, yawn, relax, wet the bed, say good night, count sheep; meditate, floss, kick, stretch, drink water, listen to music, nightmare=have a nightmare, twitch, plug in phone=charge phone, tuck in kids=tuck in, lock the door=lock doors, lie down, think, write in a journal=journal, tell a story=story, pillow fight, grind teeth, moisturize=moisturise, take medicine=take pills, use the toilet=pee=go to the bathroom, wake up, hug a teddy bear, blow out a candle, sweat, rest; steal the covers=hog the covers, rem=rapid eye movement, fart, lucid dream, wear a retainer, put in earplugs=wear earplugs, wear an eye mask=wear a sleep mask, check under the bed, take out contacts=take out contact lenses, feed the cat, sing a lullaby=lullaby, set the thermostat, fluff the pillow=fluff pillow, mumble, sleep apnea, fall out of bed, plan tomorrow, take melatonin, exfoliate, mouthwash=use mouthwash, make a wish, say prayers, undress, heal, digest, grow, white noise=listen to white noise, worry, drink tea=drink chamomile tea, take off makeup, brush hair, night terror, sleep paralysis, cough, scratch, scream, laugh
Something with a blade that spins | fan=ceiling fan, blender, helicopter, lawn mower=mower, circular saw=table saw=saw, food processor; ice skate spin=beyblade, drone, windmill, wind turbine=turbine, boat propeller=propeller=motorboat, airplane=plane, garbage disposal, weed whacker=strimmer=weed eater=string trimmer, coffee grinder, juicer; pizza cutter, chainsaw, hand mixer=mixer, snow blower=snowblower, leaf blower, angle grinder, meat slicer=deli slicer, jet engine=jet, wood chipper, hovercraft, submarine, computer fan, combine harvester=combine, hair dryer, vacuum cleaner=vacuum, air conditioner=ac, paper shredder=shredder; airboat, tiller=rototiller, spiralizer, lapidary saw=tile saw, water wheel=waterwheel, autogyro=gyrocopter, dentist drill=dental drill, wind tunnel, sawmill, tunnel boring machine, air fryer, rotary cutter, router, spice grinder, osprey, ram air turbine, milk frother, turbocharger, ice auger=auger, brush cutter, anemometer
Something you plug in | phone=phone charger=charger, tv=television, lamp=light, computer=laptop, toaster, microwave, fridge=refrigerator; vacuum=vacuum cleaner, hair dryer, fan, blender, washing machine=washer, iron, coffee maker, kettle, game console=xbox=playstation, headphones, printer, clock=alarm clock, oven; hair straightener=flat iron=curling iron, speaker, electric car=car=tesla, christmas lights, router=modem=wifi, extension cord=power strip, dishwasher, dryer, heater=space heater, air conditioner=ac, sewing machine, air fryer, guitar=electric guitar=amp, slow cooker=crock pot, monitor, stereo=radio, usb stick=usb, freezer, treadmill, projector, power drill=drill; bathtub=bath=sink, earplugs=ear plugs, heating pad=electric blanket, soldering iron, nightlight=night light, defibrillator, aquarium pump=fish tank, humidifier, dehumidifier, lava lamp, pinball machine, arcade machine, jukebox, theremin, electric toothbrush=toothbrush, bug zapper, glue gun=hot glue gun, vending machine, neon sign, electric fence, baby monitor, bread machine, waffle maker=waffle iron, hearing aid, air freshener, mri machine, record player=turntable, massage chair, electric chair, air pump, tesla coil, leak, kiln
Something you can break | glass=window, plate, bone=arm=leg, phone=phone screen, cup=mug, promise, heart, egg; vase, record=world record, law=rule, mirror, pencil, habit, tv, toy, news, ice, nail, branch=stick, bottle; bread, silence, fast, code, curse, bank, computer, chair, fever, lamp, neck, tooth, lightbulb=light bulb, bad habit, plates, wave, wind, dawn, clock=watch, camera, wishbone, pinata, chain, trust, door; sound barrier, fourth wall, wild horse=horse, mould=mold, camp, spell, seal, vow, glow stick, encryption, siege, fall, bank vault, spirit=will, monotony, stalemate, deadlock, cover, ranks, rack, atom, speed limit, water=waters, ground, character, symmetry, fibula, hymen, parole, serve, even
Something you find in a bathroom | toilet, sink, shower, toothbrush, toothpaste, towel, soap, mirror, toilet paper; bathtub=bath=tub, shampoo, conditioner, razor, plunger, floss=dental floss, mouthwash, hair dryer, comb, brush=hairbrush, scale=scales, shower curtain, toilet brush; medicine=medicine cabinet, bath mat=mat, deodorant, cotton swab=q tip=cotton bud, faucet=tap, loofah=sponge, tweezers, tissue=tissues, makeup, nail clippers, trash can=bin, perfume=cologne, shaving cream, rubber duck, candle, bathrobe=robe, tile=tiles, hand sanitizer, air freshener, drain, washcloth=face cloth; bidet, pumice stone, bath bomb, urinal, hand dryer, laundry basket=hamper, curling iron, magazine=book, tampon=pad, contact lenses=contact lens solution, dentures, spider, mold=mildew, band aid=first aid kit=bandage, bath salts=epsom salts, shower cap, extractor fan=fan, septic tank, grab bar, squeegee, soap dish, tongue scraper, water pick, towel rack=towel warmer, eyelash curler, retainer, pregnancy test, hair in the drain=hair, cotton balls, thermometer, bobby pin, grout, ballcock, potpourri, toilet seat=lid, cistern
Something people collect | stamps=stamp, coins=coin, baseball cards=trading cards=cards=pokemon cards, rocks=stones, shells=seashells, toys, books, art=paintings, money; dolls=barbies, shoes=sneakers, comics=comic books, records=vinyl, cars, action figures, magnets, postcards, antiques, stickers, autographs, watches, wine; hats, keychains, teddy bears=stuffed animals=beanie babies, mugs, spoons, guns, bottle caps, figurines, jewelry, snow globes, butterflies=bugs=insects, lego, movies=dvds, video games, model trains=trains, posters, pins, bottles, taxes=debt, garbage=trash, crystals=gems, fossils, dust, knives, tickets=ticket stubs, funko pops; thimbles, matchbooks=matchboxes, beer cans=beer mats, marbles, typewriters, swords, music boxes, skulls=bones, rent, buttons, teapots, perfume=perfume bottles, maps, garden gnomes=gnomes, arrowheads, barbed wire, license plates, lunch boxes, nutcrackers, newspapers, fountain pens=pens, ashtrays, playing cards, clocks, cookie jars, air sickness bags, meteorites, rubber ducks, salt shakers=salt and pepper shakers, evidence, unemployment, souls, feathers, telephones, ties, taxidermy, umbrellas, dues
Something with a tail | dog, cat, horse, monkey, mouse=rat, lion, fish, cow; bird, pig, fox, lizard, tiger, squirrel, whale, snake, shark, kite, airplane=plane, kangaroo, elephant, crocodile=alligator, wolf, donkey, rabbit, dinosaur; comet, mermaid, dolphin, raccoon, beaver, coin, peacock, tadpole, zebra, giraffe, deer, sheep, scorpion, dragon, devil, helicopter, goat, skunk, otter, stingray=ray, chameleon, lemur, panda, bear, opossum=possum, cheetah, leopard, turtle; sperm, tuxedo=coat, seahorse, lobster=crayfish, bell curve=distribution, wedding dress, letter q=q, centaur, minotaur, pegasus, sphinx, eeyore, platypus, armadillo, newt=salamander, gecko, trilobite, bandicoot, bacteria=bacterium, virus, tyrannosaurus rex=t rex, donut hole, comma, chinchilla, sentence, rocket, tapir, warthog, aye aye, manatee, meteor, sonic the hedgehog=sonic, tails, pikachu, coattail, detective
Something sticky | glue, honey, tape, syrup=maple syrup, gum=chewing gum=bubble gum, sticker=stickers, jam=jelly; caramel=toffee, candy, molasses=treacle, sap=tree sap=resin, post it note=sticky note=post it, marshmallow, slime, cotton candy=candy floss, spider web=cobweb=web, peanut butter, lollipop, sugar, blu tack; duct tape, mud, tar, sweat, sticky rice=rice, dough, soda=pop, band aid=bandage, popsicle, cinnamon bun=cinnamon roll, taffy, toddler=child=kid, paint, velcro, gecko, paste, nutella, donut, barbecue sauce=bbq sauce, movie theater floor=cinema floor, juice, stamp, envelope, starfish; flypaper=fly trap, birdlime, burr=burdock, snail trail=slug=snail, tree frog, baklava, spider, octopus=tentacle, mochi, asphalt, sundew=venus fly trap, frog tongue=chameleon tongue, situation, wicket, hair gel=gel, lint roller, mouse trap=glue trap, mucus=snot=booger, wallpaper, blood, earwax, ointment=vaseline, pine cone, bar floor, natto, barnacle, limpet, beeswax=wax, plaster, eyelash glue, epoxy, date=dates, marzipan, icing, agave
Something found in a hospital | doctor, nurse, bed=hospital bed, needle=syringe, patient, medicine=drugs, wheelchair, x ray=x ray machine; stethoscope, surgeon, bandage, scalpel, baby, ambulance, blood, mask=face mask, gloves, operating room=operating table, emergency room=er, iv=drip=iv drip, crutches, mri=mri machine, stretcher=gurney; heart monitor=monitor, defibrillator, waiting room, gown=scrubs, bedpan, thermometer, cast, chart=clipboard, vending machine, pharmacy, cafeteria, elevator, incubator, ventilator, flowers, gift shop, blood pressure cuff, oxygen=oxygen tank, morgue, receptionist, visitor, vaccine, wifi, anesthetic=anesthesia, ct scanner=ct scan, ultrasound; chapel, helipad=helicopter, dialysis machine, catheter, forceps, tongue depressor, sharps bin=sharps container, janitor, porter, pacemaker, prosthetic=prosthetic leg, anesthesiologist, iron lung, sutures=stitches, placenta, kidney=organ, saline, jello, centrifuge, midwife, maternity ward=maternity, icu=intensive care, autoclave, reflex hammer, clown, specimen cup=urine sample, corpse, skeleton, balloon, get well card, wristband, speculum, endoscope, therapy dog
Something you can climb | tree, mountain=hill, ladder, stairs=steps, rope, rock=rock wall=climbing wall, wall; fence, cliff, jungle gym=monkey bars, building=skyscraper, corporate ladder=career ladder, slide, pole, roof, everest=mount everest, beanstalk, tower; social ladder, scaffolding, charts, bunk bed, volcano, ice, statue, wall bars, fire escape, telephone pole, trellis=ivy, vine, crane, glacier, eiffel tower, bookshelf, great wall of china, waterfall, pyramid, chimney, treehouse, family tree, couch=sofa, fire pole, gate, net=cargo net, table; via ferrata, crows nest=mast, lamp post, drainpipe, silo, lighthouse, hair=rapunzels hair, half dome, el capitan, k2, trapeze, sand dune=dune, water tower, coconut tree=palm tree, person=dad=parents, fridge, turret, curtains, radio tower, stile, hatch, sydney harbour bridge, ladder rung, oil rig, greasy pole, matterhorn, leaderboard, ranks, throne, manhole, billboard, stalactite, empire state building, denali, bell tower, helter skelter
Something you find at an airport | plane=airplane, luggage=suitcase=bags, pilot, security, passenger=people, ticket=boarding pass, runway; passport, flight attendant, gate, baggage claim=carousel, metal detector, taxi=cab, customs, shop=duty free, restaurant, x ray machine, parking lot, trolley=cart, bathroom, conveyor belt; departure board, control tower, air traffic controller, moving walkway=travelator, starbucks=coffee shop, helicopter, escalator, sniffer dog=drug dog, lounge, shuttle bus=bus, hangar, tourist, jet bridge, chairs, car rental, border guard=border control, immigration, police, jet fuel=fuel truck, bookstore, charging station=outlet, neck pillow, delay, magazine, vending machine, currency exchange; windsock, prayer room=chapel, body scanner, baggage handler, golf cart, smoking lounge, name sign=driver with a sign, lost and found, ground crew, marshalling wands=glow sticks, bird scarer=falcon, radar, de icing truck=de icer, massage chair, sleep pod, black box, water bottle, defibrillator, unattended bag, fire truck, toblerone, translator, wheelchair, tax refund, quarantine, stanchion=rope barrier, private jet, celebrity, fingerprint scanner, tug=pushback tug, sushi
Something with teeth | person=human=mouth, shark, dog, comb, saw, crocodile=alligator, lion, zipper; cat, tiger, wolf, vampire, snake, gear=cog, fork, piranha, horse, bear, rake, monkey, beaver, dinosaur=t rex, whale, chainsaw, rat; key, baby, dentures, fish, cow, bat, rabbit, stapler remover=staple remover, walrus, hippo=hippopotamus, jack o lantern=pumpkin, zombie, dragon, dentist, elephant, hyena, dolphin, gorilla, skull, pig, sprocket, werewolf, hamster, serrated knife=bread knife=knife, bike chain, leopard, clamp=vise; narwhal, venus fly trap, cookie monster, snail, lamprey, tooth fairy=tooth fairys bag, garlic=clove, excavator=digger=backhoe, bear trap=trap, plaster cast, leech, legislation=law, wind up teeth=chattering teeth, george washington, tarsier, naked mole rat, tuatara, circular saw, jaws, pinking shears, postage stamp, tasmanian devil, moray eel=eel, goose, angler fish=anglerfish, sperm whale, transmission, crampon, ratchet, bandsaw, music box, curry comb, limpet, pliers, cheese grater, gingiva, fossil, grille
Something that flies | bird, plane=airplane, helicopter, bee, butterfly, kite, fly, superman, bat; drone, rocket, mosquito, balloon=hot air balloon, eagle, time, dragonfly, wasp, jet=fighter jet, duck, dragon, ufo=flying saucer, frisbee, owl, pigeon, seagull, paper airplane, ladybug, insect=bug, blimp=airship=zeppelin; glider=hang glider, spaceship=space shuttle, moth, santa=santas sleigh=reindeer, peter pan, tinker bell=fairy, pegasus, arrow, bullet, witch=broomstick=broom, magic carpet, flying squirrel, flying fish, parachute, golf ball=baseball=ball, flag, boomerang, angel, iron man, leaf, mary poppins, penguin, missile, jetpack, dumbo, crow, goose, parrot, hummingbird, falcon, bubble, snitch=golden snitch; sugar glider, pterodactyl=pterosaur=pteranodon, dandelion seed=dandelion, sparks=spark, shuttlecock, snowflake, buzz lightyear, trapeze artist, colugo, gyrocopter=autogyro, maple seed=helicopter seed, ash, millennium falcon, rumors, astronaut, plastic bag, gossip, toupee=wig, griffin, phoenix, javelin, discus, wingsuit, human cannonball, stork, sycamore seed, chitty chitty bang bang, tardis, pigs, pollen, saucepan, harry potter, snake=paradise tree snake, confetti, spitfire, concorde, kestrel, locust, harpy, valkyrie, falcon 9, ornithopter
A superpower | flying=flight=fly, invisibility=invisible, super strength=strength, super speed=speed, mind reading=telepathy, x ray vision, time travel; teleportation=teleport, healing=regeneration, shape shifting=shapeshifting, laser eyes=heat vision, telekinesis, immortality, super hearing, stopping time=time stop=time control, elasticity=stretching, controlling fire=pyrokinesis=fire, freezing=ice=cryokinesis, controlling water=water; night vision, breathing underwater, web shooting=webs, climbing walls=wall crawling, controlling the weather=weather control, seeing the future=precognition=predicting the future, talking to animals, mind control, invulnerability=invincibility, super intelligence=intelligence, force field=force fields, cloning=duplication, walking through walls=phasing=intangibility, size changing=shrinking=growing, electricity=lightning, super jump=jumping, super smell, magic, controlling metal=magnetism, sonic scream, flexibility, claws; astral projection, power copying=power mimicry, power stealing=power absorption, echolocation, probability manipulation=luck=good luck, controlling plants=plant control, empathy, gravity control=gravity, camouflage, photographic memory, density control, talking to the dead, illusions=illusion, animal transformation=turning into animals, camouflage skin, never sleeping, spider sense, acid spit=acid, controlling dreams=dream walking, telescopic vision, infinite money=money, poison immunity, talking to fish, sand manipulation=sand, technopathy, wings, speaking every language=omnilingualism, darkness, persuasion, earth bending=earth, explosions, cosmic power, resurrection
Something in a school | teacher, desk, student=kids, book=books, pencil, chalkboard=blackboard=whiteboard, chair, pen; backpack, computer, locker, principal, cafeteria, library, gym, bus=school bus, ruler, paper, eraser, bell, homework, classroom, playground; janitor=caretaker, calculator, globe, hallway, chalk, map, projector, office, stapler, test=exam, lunch box=lunch, bully, clock, notebook, scissors, glue, trophy case=trophy, crayons, nurse, water fountain, textbook, flag, lab=science lab, detention, vending machine, counselor, microscope, marker; bunsen burner, protractor, hall pass, class hamster=class pet=hamster, lost and found, periodic table, skeleton, dunce cap, photocopier, recorder, compass, auditorium, yearbook, pencil sharpener, report card, chewed gum=gum under the desk, fire drill=fire alarm, crossing guard, overhead projector, bulletin board, beaker, parachute, substitute teacher, band room, abacus, trampoline, kiln, frog, asbestos, mascot, prom, times table, tater tots, staff room=teachers lounge, chess club, dictionary, bleachers, pommel horse
A pizza chain or fast food restaurant | mcdonalds, burger king, wendys, kfc, subway, pizza hut, dominos, taco bell; starbucks, tim hortons, dairy queen, five guys, chick fil a, popeyes, little caesars, arbys, chipotle, papa johns, a and w=aw, dunkin=dunkin donuts, in n out, shake shack; panera=panera bread, sonic, jack in the box, white castle, carls jr, hardees, quiznos, panda express, long john silvers, whataburger, krispy kreme, baskin robbins, churchs chicken=churchs, harveys, mary browns, jimmy johns, pizza pizza, culvers, raising canes=canes, wingstop, boston pizza, new york fries, orange julius, nandos, auntie annes, cinnabon, jollibee; bojangles, checkers=rallys, del taco, el pollo loco, steak n shake, swiss chalet, booster juice, mucho burrito, freshii, sbarro, panago, greggs, pret a manger=pret, el taco tote, captain ds, firehouse subs, zaxbys, krystal, jamba juice=jamba, moes=moes southwest grill, qdoba, potbelly, blaze pizza=blaze, marcos pizza, papa murphys, round table pizza, hungry jacks, oporto, smashburger, roy rogers, burger priest, south st burger, manchu wok, thai express, mr sub, noodles and company, wimpy, telepizza, max burgers=max, lotteria, mos burger, teriyaki experience, schlotzskys, boston market, sweetgreen, cookout, la belle province=lafleur
A cartoon character | mickey mouse=mickey, bugs bunny, spongebob=spongebob squarepants, homer simpson=homer, scooby doo, donald duck, tom=jerry=tom and jerry, bart simpson=bart, daffy duck, goofy; garfield, minnie mouse, shaggy, popeye, fred flintstone, charlie brown, snoopy, peter griffin, patrick=patrick star, tweety=tweety bird, squidward, pluto, dora=dora the explorer, road runner, stewie=stewie griffin, porky pig, winnie the pooh, wile e coyote=coyote, sylvester; lisa simpson=lisa, marge simpson=marge, betty boop, yogi bear, eric cartman=cartman, johnny bravo, dexter, daphne, velma, bluey, peppa pig, tasmanian devil=taz, elmer fudd, pink panther, he man, mr krabs, sandy cheeks, blossom=bubbles=buttercup=powerpuff girls, ben 10, kim possible, arthur, brian griffin, bender, rick=rick sanchez, morty, finn=jake=finn the human, barney rubble, george jetson, smurfette=papa smurf, felix the cat, danny phantom, timmy turner, phineas=ferb, perry the platypus, aang, wilma flintstone, foghorn leghorn, pepe le pew, kenny, inspector gadget, casper, caillou; yosemite sam, marvin the martian, snagglepuss, huckleberry hound, top cat, speedy gonzales, droopy, underdog, mr magoo, rocky=bullwinkle, courage=courage the cowardly dog, plankton, doug, daria, hank hill, tommy pickles=chuckie, heathcliff, dick dastardly=muttley, penelope pitstop, secret squirrel, hong kong phooey, captain caveman, astro boy, dangermouse=danger mouse, count duckula, bananaman, milhouse, mr burns, ned flanders, moe szyslak=moe, zuko, toph, marceline, gravity falls=dipper=mabel, stimpy=ren, cow=chicken, space ghost, squidbilly, atom ant, quick draw mcgraw, magilla gorilla, boo boo, gary the snail=gary, zoidberg, bojack horseman, bobs burgers=tina belcher=louise belcher, archer, steven universe, wakko=yakko=dot, pinky=brain, darkwing duck, scrooge mcduck
Something in a wallet or purse | money=cash=bills, credit card=debit card=bank card, id=identification, drivers license=license, coins=change, lipstick=lip balm=chapstick, phone, keys; receipt=receipts, photo=photos=family photo, gift card, business card, makeup, pen, tissues=tissue, gum, health card=insurance card, mirror, wallet, hand sanitizer, condom, tampon=pad, passport; library card, loyalty card=points card, bus pass=metro card=transit card, coupon, perfume, sunglasses=glasses, mints, candy, medicine=pills=painkillers, social security card, stamps, checkbook=checks=cheque, ticket=ticket stub, notebook, membership card=gym card, hair tie, headphones=earbuds, hand cream=lotion, snack, lint, comb=brush, nail file; lottery ticket, moth=moths, epipen, inhaler, spare key, band aid=plaster, punch card, tweezers, fortune=fortune cookie fortune, safety pin, bobby pin, hotel key=key card, pepper spray, foreign money=euros, toothpick, guitar pick, lucky charm=four leaf clover, blood donor card=organ donor card, old love note=note, sewing kit, dog, umbrella, baby teeth, travel card, vaccination card, tile=airtag, straw, bottle opener, measuring tape, floss, usb stick, wet wipes, two dollar bill, costco card, sd card
An extreme or unusual sport | skydiving, bungee jumping, surfing, skateboarding, snowboarding, rock climbing, base jumping; bmx, parkour, motocross=dirt biking, white water rafting=rafting, scuba diving, hang gliding, paragliding, ice climbing, wingsuit flying, mountain biking, cliff diving, bull riding, free solo=free climbing=free soloing, skiing; kitesurfing=kiteboarding, bobsled=bobsleigh, luge, skeleton, windsurfing, cheese rolling, ultimate frisbee, quidditch, roller derby, heli skiing, freediving, zorbing, curling, sumo wrestling=sumo, ultramarathon, axe throwing, drag racing, slacklining, street luge, wakeboarding, spelunking=caving, kayaking, ziplining, sandboarding, water skiing, competitive eating=hot dog eating, dodgeball; extreme ironing, underwater hockey=octopush, chess boxing, wife carrying, bog snorkelling=bog snorkeling, toe wrestling, sepak takraw, camel racing, ferret legging, volcano boarding, canyoning, coasteering, worm charming, hurling, buzkashi, kabaddi, shin kicking, lawnmower racing=lawn mower racing, highlining, tree climbing, unicycle hockey, capoeira, skijoring, caber toss, running of the bulls, cycle ball, bossaball, disc golf, pillow fighting, thumb wrestling, ostrich racing, speed skiing, noodling, dog surfing, storm chasing, jousting, air guitar, phone throwing=mobile phone throwing, land diving, bed racing, outhouse racing, elephant polo, gurning
Something made of paper | book, newspaper, magazine, money, bag=paper bag, toilet paper, envelope, airplane=paper airplane, card=greeting card; origami=paper crane, map, poster, receipt, notebook, paper towel, wallpaper, napkin, letter, tissue=kleenex, ticket, box, cup=paper cup, plate=paper plate, sticky note=post it; coffee filter, calendar, straw=paper straw, stamp, kite, lantern=paper lantern, passport, cigarette, confetti, postcard, diploma, menu, wrapping paper=gift wrap, comic book=comic, tea bag, playing cards=cards, contract, label, party hat, photograph, origami crane, fan, diary, paper clip, bookmark, business card, sandpaper, wasp nest=hornets nest, doily, snowflake=paper snowflake; papier mache=paper mache=pinata, fortune teller=cootie catcher, cupcake wrapper=cupcake liner, lampshade, shoji screen=shoji, parking ticket, tarot card, litmus paper, dress pattern=sewing pattern, blueprint, hospital gown, ballot, streamer, paper doll, rolling papers, scroll, lottery ticket, flyer, magna carta, paper chain, dictionary, certificate, coaster, treasure map, crossword, egg carton, bus transfer, filing folder=folder, sheet music, coffee cup sleeve, pop up book, birth certificate, constitution, fly paper
Something you can ride | horse, bike=bicycle, car, bus, motorcycle, train, roller coaster, skateboard, scooter; elephant, camel, donkey, plane, wave, bull, subway=metro, taxi, boat, elevator, tricycle, carousel=merry go round, escalator, pony, ferris wheel, snowmobile, surfboard, unicycle; atv=quad bike, segway, sled=toboggan, ostrich, magic carpet, jet ski, tram=streetcar, snowboard, golf cart, dragon, broomstick, tractor, ski lift=chairlift, hot air balloon, mechanical bull, ferry, dolphin, zipline, rocking horse, helicopter, go kart, tandem, hoverboard, bumper car, rickshaw, unicorn, wagon, llama, lawn mower, water slide=slide, buffalo, space hopper; hobby horse, coattails, penny farthing, gondola, monorail, yak, sandworm, mule, zamboni, hippogriff, luck, turtle, funicular, stair lift=stairlift, reindeer, banana boat, zebra, horse drawn carriage, log flume, bodyboard, dogsled, trolley=shopping cart, giant tortoise=tortoise, cab, rodeo sheep=sheep, missile=atomic bomb, momentum, pig, storm, thermals, tauntaun, seahorse, whale, swan boat, cable car, tank, lightning, reverse bungee, penguin, pogo stick, wheelbarrow, alpaca
Something red | apple, fire truck=fire engine, blood, strawberry, rose, stop sign, tomato, cherry, heart; ferrari, lipstick, ketchup, santa claus=santa, fire, wine=red wine, raspberry, mars, traffic light=stop light, ruby, elmo, ladybug, crayon, pepper=red pepper, watermelon, spiderman, coca cola=coke, brick, devil; lobster, fire hydrant, canadian flag, cardinal, clifford=clifford the big red dog, chinese flag, swiss army knife, crab, radish, poppy, target, eyes, mailbox, tongue, sunburn, carpet=red carpet, cranberry, robin, telephone box=phone booth, beet=beetroot, hair, rash, clown nose, sunset, nose, solo cup, netflix, barn, pomegranate, flag, rust, chili=chili pepper, fire ant, iron man, poinsettia, tabasco=hot sauce, salsa, pimple, macdonalds sign, lightning mcqueen, mario; ace of hearts, tikka masala, uluru=ayers rock, soviet union=communism, red square, baboon bottom=baboon butt, betelgeuse, jupiters red spot=great red spot, wax seal, dorothys shoes=ruby slippers, light saber=lightsaber, scarlet ibis, kidney beans, kidney, lava, matador cape, chinese lantern, rooster comb=wattle, pimento, radio flyer=wagon, babybel, dragon fruit, cayenne pepper, saffron, deadpool, hellboy, hal 9000, salvation army bucket, mountie=mountie uniform, golden gate bridge, squid game guard, moulin rouge, exit sign, giants causeway, corvette, holly berry, rubiks cube, monopoly hotel, red panda, muscle, copper wire, brake light, flamenco dress, lifeguard, kryptonite, cochineal, vermilion
Something yellow | banana, sun, lemon, corn, taxi, school bus, sunflower, cheese, duck=rubber duck; bee, egg yolk=yolk, mustard, butter, spongebob, pikachu, daffodil, gold, submarine=yellow submarine, minion=minions, simpsons=homer simpson, pineapple, canary, chick, dandelion, highlighter, pee=urine, crayon, post it note=sticky note; lion, star, tweety=tweety bird, giraffe, traffic light, caution tape, winnie the pooh, smiley face=emoji, custard, lemonade, pepper=yellow pepper, honey, popcorn, squash, big bird, pencil, teeth, raincoat, tennis ball, mcdonalds arches=mcdonalds, french fries=chips, hard hat, wasp, sand, tulip, hair=blonde hair, ikea, pages=yellow pages, snapchat, ferrari, yellow brick road, leaf, mango, digger=excavator, lego head=lego, yield sign, wet floor sign, turmeric, pac man, cat eyes, grapefruit, bumblebee; jaundice, saffron, sulfur=sulphur, tour de france jersey=yellow jersey, coldplay song=coldplay, bart simpson, brass, tonka truck, blinkys, life jacket, rapeseed=canola field, cheerios box, nicotine stain, pus, penalty card=yellow card, goldfinch, polenta, van gogh painting=sunflowers, saturn, snow, uranium=yellowcake, curious george hat=man in the yellow hat, lion king, sherbet, lisa simpson, banana slug, golden retriever, topaz, amber, colombian flag, first down line, hornet, custard tart, yellowstone, wolverine, beer, hi vis vest, plantain, school pencil, chartreuse, livestrong bracelet
Something you find in a garage | car, tools, bike=bicycle, lawn mower, hammer, garage door, ladder, screwdriver, tires=tire; rake, shovel, oil=motor oil, toolbox, paint=paint cans, freezer, boxes, wrench, workbench, snow blower, garbage can=trash can, hockey stick, christmas decorations=christmas lights, drill, saw, broom, hose, motorcycle, nails; shelves, snow tires=winter tires, skis, sports equipment, garage door opener, camping gear=tent, jack=car jack, golf clubs, extension cord, spider, gas can=jerry can, antifreeze=windshield washer fluid, basketball, wheelbarrow, recycling bin, jumper cables, mouse=mice=rat, cooler, fishing rod, leaf blower, axe, shop vac=vacuum, sled=toboggan, power tools, old furniture=couch, washing machine, beer fridge=fridge, weed whacker, drum kit=band, kayak=canoe, pegboard, air compressor, duct tape, ping pong table, clamp; mouse trap, wd 40, stud finder, sawhorse, oil stain, water heater, creeper, vise, belt sander, cat litter, tarp, license plate, zip ties, half finished project, garage sale sign, cobweb=cobwebs, rust, spare key, dartboard, treadmill, level=spirit level, tennis ball on a string, electrical panel=fuse box, hubcap, soldering iron, propane tank, bungee cord, sump pump, kiddie pool, croquet set, funko, startup company=startup, anvil, roof rack, chamois, air freshener, bird seed, car seat, radon
Something you find on a farm | cow, pig, chicken=hen, horse, tractor, barn, farmer, hay=hay bale, sheep; goat, corn, duck, rooster, eggs, scarecrow, crops, donkey, fence, wheat, field, milk, dog=sheepdog, silo, mud, turkey, manure=cow poop, pitchfork, plow=plough, vegetables, cat; stable, combine harvester=combine, windmill, bull, truck, goose, pond, straw, greenhouse, seeds, trough, pumpkins=pumpkin patch, orchard, dirt=soil, chicken coop=coop, barbed wire, bees=beehive, fertilizer, mouse=mice=rat, rabbit, wheelbarrow, lamb, crows, potatoes, llama=alpaca, farmhouse, irrigation, apple tree, cowboy, gate, milking machine, piglet; weather vane, electric fence, cattle grid, sugar cane, crop circle, udder, salt lick, tumbleweed, shepherd, farmhand, crop duster, scythe, hayloft, slurry, goats cheese, wool, ostrich, root cellar, wasps nest, bird of prey, baler, vineyard, milking stool, quad bike, veterinarian=vet, outhouse, corn maze, wellington boots=wellies=rubber boots, anvil, yoke, water tower, incubator, well, dairy, soybeans, compost, fox, tick, tornado, guinea fowl, axe, muck spreader, shotgun, cattle prod, seed drill, auction, mule, butter churn
Something people are afraid of | spiders=spider, heights, snakes, the dark=dark, death=dying, clowns, ghosts, public speaking, sharks; flying, needles, bugs=insects, water=drowning, small spaces=claustrophobia=tight spaces, monsters, fire, germs, being alone=loneliness, zombies, dentist, failure, bears, thunder=lightning=storms, doctors, dolls, blood, commitment; the unknown=unknown, rejection, dogs, crowds, birds, rats=mice, god, open spaces=agoraphobia, pain, vampires, aliens, murderers=serial killers, war, losing a loved one, bees=wasps, cockroaches, change, growing old=aging, bats, elevators, ocean, police, love, getting lost, nightmares, the future=future, guns, cancer=disease, taxes, parents=mom, dinosaurs, nuclear war, tornadoes, the devil=demons, scary movies, driving, earthquakes, robots, spoken word; holes=trypophobia, long words, moths=butterflies, friday the 13th=number 13=thirteen, buttons, mirrors, being buried alive, quicksand, mannequins, moon, balloons=balloon popping, phone calls=answering the phone, cotton balls, mothers in law=mother in law, black cats, running out of phone battery, chickens, piranhas, big brother, spiders in shoes, nothing, frogs=toads, geese, public toilets, vomiting, hair in food, ventriloquist dummies, escalators, stairs, being watched, ladders, success, garden gnomes, mayonnaise, bridges, cheese, belly buttons, swans, moose, feet, volcanoes, spontaneous combustion, bananas, bermuda triangle, asteroids, peanut butter sticking to the roof of your mouth=peanut butter, fear itself=fear
Something you find at a wedding | bride, groom, cake=wedding cake, ring=rings, dress=wedding dress, flowers=bouquet, bridesmaids=bridesmaid; best man, priest=officiant=minister, dj=band, champagne=alcohol, dancing=dance floor=first dance, church, photographer, guests, food, music, groomsmen, flower girl, veil, gifts=presents, tuxedo=suit, vows, love, kiss, candles; ring bearer, maid of honor, invitation=invitations, speech=speeches=toast, garter, limousine=limo, rice=confetti, tears=crying, open bar=bar, in laws=mother in law, father of the bride, aisle, marriage certificate, tent, table=tables, dove=doves, family, drunk uncle, altar, videographer, seating chart, bow tie, caterer, guest book, party favors, arch, photo booth, centerpiece, buffet, organ, chocolate fountain, wedding planner, ex; sugared almonds, something blue=something borrowed, cake topper, unity candle, tin cans, conga line, chicken dance, cold feet, handkerchief, ice sculpture, place cards, boutonniere=buttonhole, chuppah, broken glass, runaway bride, objection, elvis impersonator, wedding crasher, prenup=prenuptial agreement, horse and carriage, harpist, cufflinks, electric slide, macarena, folding chairs, hen party, string quartet, hangover, fascinator, train, henna, kilt, bagpipes, disposable camera, justice of the peace, awkward dancing, penguin suit, cash bar, plus one, sparklers, mints, tiara
Something you can catch | ball, fish, cold, flu, bus, butterfly, frisbee, bug, football; train, disease=virus, thief=criminal=robber, mouse, baseball, bird, covid, pokemon, fire, plane, wave, bouquet, breath, fly, crab, flight, feelings, rabbit, eye=someones eye; firefly=fireflies, lobster, bad guy, movie=film, sun=some rays, boomerang, rat, drift, attention, z=some zs, snowflake=snow, sleep, falling star=shooting star, spider, bullet, cooties, person, frog, game, tan, chicken, snake, cheater, monster, leprechaun, squirrel, bear, tuna, dream, animal, taxi=cab, concert, shark, hiv=std=sti, raindrop, error=mistake; red handed, wind=wind of something, your death=death, a break=break, big foot=bigfoot, 22=catch 22, greased pig, grenade, serve, typo, knife, fly ball, popcorn, salmon, monkey, chickenpox, lyme disease, ebola, garter, uber, kiss, roadrunner, gingerbread man, exception, light, crook, rabies, malaria, moonbeam=moonlight, eel, glimpse, trout, up, flak, hell, big break, whiff, fancy, foul ball, kite, trapeze artist, pigeon, mumps, crayfish, chlamydia, yawn, fever=dance fever, giggles, cloud
Something that melts | ice, ice cream, snow, butter, cheese, chocolate, candle=wax, popsicle; snowman, iceberg=glacier, plastic, metal, ice cube, crayon, marshmallow, gold, iron, wicked witch=wicked witch of the west, ice cap=polar ice caps, heart, candy, icicle; steel, sugar, lava=rock, frost, lead, snowflake, igloo, solder, glass, lip balm=lipstick, sherbet=sorbet, margarine, gelatin=jello, coconut oil, olaf, fat=lard, frosty the snowman, silver, makeup, face, copper, aluminum=aluminium, brain, milkshake, asphalt=tar, hail, soap, tupperware, frozen yogurt, caramel, nuclear reactor=nuclear core, frosting=icing, gallium, m and ms, slush=slushie; mercury, clocks=dalis clocks=salvador dali clock, permafrost, tooth cap, fondue, tension, terminator=t 1000, mozzarella, raclette, plutonium, polyester, whipped cream, ghee, ferrero rocher, glue stick, vinyl record, nazi=nazis in indiana jones, fuse, tin soldier=toy soldier, magma, paraffin, chernobyl, witch, wax figure, icarus wings=icarus, resolve, bitumen, ice sculpture, tungsten, rubber, cutlery, dippin dots, igloo hotel=ice hotel, snow cone, astronaut ice cream, frosty, sealing wax, tar sand, anger, ozone, nougat, ice rink
Something you use only once | toilet paper, condom, tissue, paper plate=paper cup, match, paper towel, napkin, stamp, bandage=band aid, diaper; needle=syringe, tampon=pad, straw, plastic bag=garbage bag, bullet, firework=fireworks, ticket, plastic fork=plastic cutlery, q tip=cotton swab, coffee filter, tea bag, disposable camera, parachute, wedding dress, bomb=grenade, floss; toothpick, airbag, envelope, staple, zip tie, bubble wrap, face mask, gloves=latex gloves, wrapping paper, coffin=casket, scratch card=lottery ticket, sticky tape=tape, birthday candle, egg, ketchup packet, wet wipe=baby wipe, glow stick, pregnancy test, water balloon, seed, aluminum foil, plastic wrap, prom dress, pinata, toothbrush, hand warmer, gift card, razor, cupcake liner, bottle cap, confetti, sticker, virginity, tattoo ink=temporary tattoo; urn, burner phone, cocoon, wedding cake, placenta, bee sting=stinger, passcode=one time password, time capsule, self destruct button, nicotine patch, flare, ballot, wishbone, fire blanket, k cup=coffee pod, dna swab, communion wafer, umbilical cord, booster rocket, cigarette, epipen, tear gas, ejector seat, chopsticks, umbrella in a drink=cocktail umbrella, blasting cap, christening gown, poppy, electric chair, crime scene tape, suicide pill, birth certificate, piggy bank, dowry, boarding pass, thank you card, mousetrap=glue trap, dynamite, wax strip, fortune cookie, dissertation, get out of jail free card, champagne cork, torpedo, noose
Something that makes a loud noise | siren=police siren=ambulance, thunder, fire alarm, plane=jet, horn=car horn, dog=dog barking, bomb=explosion, train, drum=drums; gun=gunshot, baby=baby crying, fireworks, speaker, concert, motorcycle, chainsaw, lion, alarm clock=alarm, whistle, trumpet, rocket, vacuum cleaner=vacuum, lawn mower, jackhammer, bell, helicopter; airhorn=air horn, elephant, rooster, blender, crowd=stadium, scream=screaming, kids=children, train whistle, megaphone, cannon, garbage truck, truck, volcano, car alarm, smoke detector, electric guitar=guitar, garbage disposal, bagpipes, whale, construction site, wolf, tuba, race car, gorilla, balloon popping=balloon, mom, tornado, waterfall, leaf blower, foghorn, neighbours=neighbors, car crash, hair dryer, sonic boom, nail gun, seagull, church bell, waves; cicada=cicadas, howler monkey, vuvuzela, krakatoa, pistol shrimp, peacock, donkey, gong, thunderclap, opera singer, coffee grinder, hyena, big ben, hand dryer, seismic cannon, avalanche, blue whale, church organ, kakapo, drill sergeant, fart, sneeze, cockatoo, burp, auctioneer, car backfiring, tyre bursting, pile driver, frog, bullroarer, pressure cooker, wood chipper, cymbal=cymbals, snoring=snore, starting pistol, dial up modem, ice cream truck, chalkboard=nails on a chalkboard, yodeler, tsunami siren, dishwasher, geese, screaming goat, cement mixer, glacier calving, tennis player, fire cracker=firecracker, banshee, rapture, toilet flushing
Something that comes in a pair | shoes=shoe, socks, gloves=mittens, eyes, earrings, pants=jeans, glasses=sunglasses, scissors, hands; feet, ears, legs, twins, boots, dice, skis, chopsticks, underwear, shorts, headphones=earbuds, arms, lungs, kidneys, contact lenses, skates=ice skates, shoelaces; slippers, sandals=flip flops, tweezers, pliers, wings, handcuffs, tights=pantyhose, drumsticks, pajamas, bunk beds, couple, cufflinks, breasts=boobs=balls=testicles, salt and pepper=salt and pepper shakers, crutches, goggles, binoculars, bikini, knees, windshield wipers, pedals, eyebrows, nostrils, speakers, aces=cards, parents, walkie talkies, shoulder pads, hearing aids, stilts, leggings, crocs, lips, tongs, cymbals, skis poles=ski poles, thumbs; castanets, maracas, chromosomes, bookends, curtains, knitting needles, garden shears, bagpipes, stirrups, suspenders=braces, electrons, saddlebags, nunchucks, sai, horns=antlers, swimming flippers=flippers=fins, roller skates, false teeth, ovaries, animals on noahs ark=noahs ark, bongos=bongo drums, calipers, spats, headlights, base pairs, elbow pads, compasses, swans, love birds=lovebirds, nail clippers, tonsils, cherries, semi detached houses, turtle doves, nipples, epaulettes, bifocals, candlesticks, forceps, magi, quotation marks, brackets=parentheses, bolt cutters, fuzzy dice, butt cheeks, bike panniers, conjoined twins, bellows, gemini, oars=paddles, coveralls
Something you see in the sky | sun, moon, stars, clouds, birds, plane=airplane, rainbow; helicopter, lightning, rain, kite, balloon=hot air balloon, snow, satellite, fireworks, shooting star=meteor, planet=planets, drone, ufo, sunset=sunrise, bat, superman, smoke, butterfly, blimp; northern lights=aurora borealis=aurora, comet, milky way, venus, mars, constellation=big dipper, eclipse=solar eclipse, eagle, rocket, contrail=chemtrails, space station=international space station, parachute=skydiver, storm, fog, hail, tornado, bee=bug, santa, dragon, smog, paper airplane, skywriting, north star, angel, god=heaven, jupiter, pollution, missile, thunder, hawk, blue, galaxy, dust, supernova, orion, helium balloon=balloons; sun dog=sundog, noctilucent clouds, starling murmuration=murmuration, southern cross, pleiades, bat signal, weather balloon, mushroom cloud, jet stream, moonbow, starlink, green flash, zeppelin, planes lights, searchlight, ball lightning, volcanic ash, sirius, saturn, halo, ozone, banner plane=banner, paraglider, zodiac, flock of geese=geese, skyscraper, flying pig=pigs, cumulonimbus, cirrus, cumulus, meteor shower, betelgeuse, ferris wheel, locusts, virga, chinese lantern=sky lantern, vapor, contrails, golf ball, a bird a plane, asteroid, wingsuit, witch, dandelion seeds, crescent moon, andromeda, nimbus, crane, mary poppins, laser, waterspout
Something at the circus | clown, elephant, lion, tent=big top, acrobat=acrobats, ringmaster, trapeze artist=trapeze, popcorn, tightrope=tightrope walker; tiger, juggler, cotton candy=candy floss, horse, unicycle, monkey, bear, lion tamer, cannon=human cannonball, fire breather=fire eater, animals, bearded lady, magician, audience=crowd, clown car, strong man=strongman, balloon, peanuts; hoop=ring of fire, stilt walker=stilts, contortionist, sword swallower, trampoline, whip, seal=sea lion, cage, music, makeup, animal trainer, red nose, costume=costumes, bleachers, tickets, children, knife thrower, freak show, net=safety net, lights, sawdust, spotlight, top hat, pie=cream pie, train, ball, camel, giraffe, zebra, dog=dogs, caravan, tattooed man, siamese twins, elephant poop, protester; calliope, flea circus=fleas, plate spinner, mime, aerial silks, wheel of death, organ grinder, slide whistle, fortune teller, poodle, seltzer bottle=squirting flower, big shoes, carny, two headed cow, motorcycle globe=globe of death, bed of nails, ladder act, concession stand, leotard, candy apple=toffee apple, teeterboard, hula hoops=hula hoop, dumbo, pt barnum=barnum, bass drum, snake charmer, wax museum, human pyramid, roustabout, bowler hat, bullwhip, marching band, straw, wolf boy, trick rider, foot juggling, diabolo, escape artist, ostrich, tutu
Something you find in a fridge | milk, eggs, cheese, butter, juice=orange juice, ketchup, water, vegetables, beer; lettuce, yogurt, mustard, leftovers, meat, fruit, ham, chicken, mayonnaise=mayo, soda=pop=coke, light, jam=jelly, bacon, carrots, apples, pickles, salad, cream; salad dressing=ranch, shelf, drawer=crisper, hot sauce, bread, wine, baking soda, margarine, sour cream, cream cheese, grapes, tomato, celery, soy sauce, pizza, cake, relish, lemon, tofu, onion, broccoli, salsa, maple syrup, whipped cream, beef, sausages=hot dogs, cold cuts=deli meat, fish, lunch, hummus, cucumber, strawberries, ice, chocolate, barbecue sauce, pudding, tortillas; batteries, nail polish, face mask, insulin, film=camera film, horseradish, sourdough starter, breast milk, mold, tartar sauce, capers, olives, anchovies, fish sauce, miso, kimchi, sauerkraut, kombucha, medicine, buttermilk, parsley, takeout, champagne, pate, oat milk=almond milk, tupperware, chutney, coleslaw, rhubarb, yeast, something unidentifiable=mystery container, caviar, thermostat, gravy, half an onion, lunchables, wasabi, eye cream, eye drops, cookie dough, ice pack, lard, old takeout, tahini, worms=bait, flowers, corsage, guacamole, human head, string cheese, vaccine, leek
A country's traditional or national dish | pizza, sushi, tacos=taco, hamburger=burger, pasta=spaghetti, curry, poutine, fish and chips, paella; kebab, croissant, pho, ramen, pad thai, hot dog, burrito, dumplings, kimchi, haggis, fried rice, souvlaki, gyro=gyros, schnitzel=wiener schnitzel, falafel, hummus, tikka masala=chicken tikka masala, lasagna, bibimbap, shawarma, apple pie, roast beef=sunday roast, biryani; goulash, borscht, pierogi, moussaka, couscous, ceviche, feijoada, jerk chicken, peking duck, fondue, waffles=waffle, swedish meatballs=meatballs, jollof rice=jollof, enchiladas, mole, tamales, empanada=empanadas, butter chicken, risotto, spring rolls, samosa, bratwurst, sauerkraut, baguette, escargot, dim sum, tempura, satay, nasi goreng, meat pie, irish stew, laksa, coq au vin, tagine, bulgogi, stroganoff=beef stroganoff, arepa=arepas, tortilla, asado; fufu, injera=doro wat, rendang, bobotie, bandeja paisa, pupusa=pupusas, gallo pinto, ackee and saltfish=ackee, cou cou, callaloo, momo=dal bhat, plov, khachapuri, dolma, cevapi, banitsa, smorrebrod, bigos, stamppot, moules frites=mussels, rosti, bacalhau, pastel de nata, mansaf, kibbeh, koshari=koshary, ful medames, chicken adobo=adobo, lechon, amok, larb, hainanese chicken rice=chicken rice, chili crab, bunny chow, sadza, ugali, nasi lemak, hakarl, raclette, svickova, biltong, vegemite, pavlova, hangi, ropa vieja, mofongo, griot, lomo saltado, cuy=guinea pig, chivito, pabellon criollo, sarmale, mamaliga, beshbarmak, thieboudienne, waterzooi, lutefisk, fishball, khao niao, mohinga, hot pot, kabsa, machboos, cepelinai, karelian pasty, fårikål=farikal, frikadeller
A TV show from any time | friends, the simpsons=simpsons, game of thrones, breaking bad, the office=office, seinfeld, stranger things, jeopardy, survivor; family guy, big bang theory, greys anatomy, lost, south park, the walking dead=walking dead, sesame street, spongebob squarepants=spongebob, how i met your mother, modern family, the sopranos=sopranos, brooklyn nine nine, parks and recreation=parks and rec, squid game, house, ncis, the crown, saturday night live=snl, american idol, law and order, wheel of fortune, csi, doctor who, star trek, bridgerton, cheers, euphoria, wednesday; suits, sherlock, frasier, dexter, the wire, peaky blinders, black mirror, downton abbey, succession, the bachelor, the mandalorian, better call saul, criminal minds, supernatural, full house, scrubs, new girl, community, 30 rock, schitts creek, the good place, house of cards, orange is the new black, x files, the voice, big brother, love island, buffy=buffy the vampire slayer, baywatch, fresh prince=fresh prince of bel air, two and a half men, the last of us, ted lasso, the bear, severance, the price is right, happy days, mash, futurama, narcos, money heist, homeland, vikings, 24, prison break, desperate housewives, gilmore girls, sex and the city, that 70s show, the boys, mad men, dallas, bobs burgers, rick and morty, it's always sunny in philadelphia=its always sunny, everybody loves raymond, white lotus, i love lucy, hannah montana, icarly, teletubbies, blues clues, bluey, avatar the last airbender=avatar, dora the explorer, shameless, glee, riverdale, vampire diaries, gossip girl, pretty little liars, love is blind, amazing race, dragons den=shark tank, hockey night in canada; twin peaks, twilight zone, gilligans island, corner gas, trailer park boys, letterkenny, kims convenience, degrassi, murdoch mysteries, columbo, murder she wrote, magnum pi, knight rider, the a team=a team, macgyver, fawlty towers, monty pythons flying circus=monty python, blackadder, mr bean, only fools and horses, coronation street, the good wife, the leftovers, deadwood, six feet under, battlestar galactica, firefly, fargo, true detective, chernobyl, band of brothers, the americans, mindhunter, dark, ozark, arrested development, curb your enthusiasm, veep, what we do in the shadows, the it crowd, peep show, great british bake off=great british baking show, taskmaster, fraggle rock, reading rainbow, the brady bunch=brady bunch, the jeffersons, all in the family, golden girls, alf, quantum leap, sliders, hogans heroes, bewitched, the munsters, the addams family=addams family, dynasty, er, beverly hills 90210=90210, melrose place, dawsons creek, one tree hill, heroes, fringe, alias, monk, psych, burn notice, bones, castle, the mentalist, luther, broadchurch, line of duty, killing eve, fleabag, derry girls, orphan black, schitts, heartland, road to avonlea, the littlest hobo, mr dressup, the friendly giant, the red green show=red green show, are you being served, dads army, due south, xena, hercules, stargate, babylon 5, red dwarf`,
// question about words | pattern | what it means in the reveal
words:`A word that starts with KN|^kn
A word that ends in -OLOGY|ology$
A word with a double O|oo
A word that starts and ends with the same letter|^(.).+\\1$
A word with two Zs|z.*z
A word that ends in -ETTE|ette$
A word that contains X in the middle|^[^x]+x[^x]+$
A word that ends in -OUGH|ough$
A word with no A, E, I, O or U|^[^aeiou]+$
A word that starts with Q|^q
A word that ends in the letter I|i$
A word with three of the same vowel in it|([aeiou]).*\\1.*\\1
A word that ends in -ISH|ish$
A word that starts with PH|^ph
A word that contains CAT|cat
A word that ends in -LE and has six letters|^.{4}le$
A word that starts with V|^v
A word that ends in the letter O|o$
A word that contains the letters ART in a row|art
A word that starts with UN|^un
A word with a double T|tt
A word that ends in -CK|ck$
A word that contains J but doesn't start with it|^[^j]+j
A word that starts with SW|^sw
A word that ends in -IQUE|ique$
A word that contains EIGH|eigh
A word that starts with OUT|^out
A word that ends in the letter U|u$
A word that contains the letters MPT|mpt
A word that reads the same backwards|PAL
A word that starts with a vowel and ends with a vowel|^[aeiou].*[aeiou]$
A word that ends in -NESS|ness$
A word that starts with WR|^wr
A word with K as its third letter|^..k
A word that ends in -FUL|ful$
A word that contains a hidden number, like ONE or TEN|one|two|six|ten|four|five|nine|seven|eight|three
A word that starts with BL|^bl
A word that ends in -AGE|age$
A word with a double C|cc
A word that starts with SPL or SPR|^sp[lr]
A word of eight letters that ends in -ING|^.{5}ing$
A word that contains BAR|bar
A word that starts with GH or GN|^g[hn]
A word that ends in the letters TCH|tch$
A word that contains Y in the middle and no other vowel|^[^aeiouy]+y[^aeiouy]+$
A word that starts with MIS|^mis
A word that ends in -DOM, -HOOD or -SHIP|(dom|hood|ship)$
A word that contains W but doesn't start with it|^[^w]+w
A word that starts with X, Y or Z|^[xyz]
A word that ends in -IC and starts with M|^m.*ic$`,
// The best answer to each prompt, picked by hand, and the ones that only sound clever: prompt|best|too clever
gems:`Something you find in a kitchen|Mandoline|garlic press, melon baller, spatula
A fruit|Mangosteen|dragon fruit, star fruit, kumquat
A vegetable|Romanesco|kohlrabi, artichoke, bok choy
A dog breed|Xoloitzcuintli=xolo=mexican hairless|basenji, shiba inu, borzoi
A bird|Shoebill=shoebill stork|toucan, kookaburra, cassowary
A sea creature|Vampire squid|axolotl, narwhal, anglerfish
An animal with stripes, spots or patches|Okapi|quoll, ocelot
A musical instrument|Glass harmonica=glass armonica|theremin, didgeridoo, triangle
A sport in the Olympics|Trampoline=trampolining|curling, fencing, modern pentathlon
Something at the beach|Message in a bottle|metal detector, driftwood
Something you might find in space|Golden record=voyager golden record|black hole, tesla
A kind of cheese|Halloumi|gouda, limburger, gorgonzola
A pizza topping|Banana|pineapple, anchovies
An ice cream flavor|Tiger tail=tiger|rocky road, pistachio, green tea
A breakfast food|Shakshuka|eggs benedict, avocado toast
A kind of sandwich|Francesinha|reuben, banh mi
A kind of pasta|Orecchiette|farfalle, gnocchi, orzo
A color|Mummy brown|chartreuse, cerulean, mauve
A flower|Corpse flower=titan arum|orchid, hydrangea, bird of paradise
A tree|Dragon blood tree=dragons blood tree|baobab, sequoia, monkey puzzle
An insect|Glasswing butterfly=glasswing|praying mantis, dung beetle
A mammal found in Africa|Pangolin|meerkat, aardvark, honey badger
An animal native to Australia|Thorny devil=thorny lizard|platypus, wombat, quokka
A reptile|Tuatara|komodo dragon, gila monster, axolotl
A dinosaur|Therizinosaurus|ankylosaurus, pachycephalosaurus
A part of the body|Philtrum|uvula, appendix, pinky toe
A job|Food taster|astronaut, taxidermist, actuary
A piece of clothing|Jorts|cummerbund, fedora, poncho
Something you find in an office|Water cooler|staple remover, rolodex
Something you pack for a camping trip|Harmonica|bear spray, compass
A card game|Egyptian rat screw=egyptian ratscrew|uno, cribbage, euchre
A board game|Mouse trap|settlers of catan, ticket to ride, risk
A Disney animated movie|Treasure planet|lilo and stitch, fantasia, the black cauldron
A Harry Potter character|Nearly Headless Nick=headless nick|dobby, luna lovegood, neville longbottom
A Marvel superhero or villain|Howard the Duck|deadpool, squirrel girl, groot
A Pokémon|MissingNo=missingno|snorlax, magikarp, ditto
A car brand|DeLorean|tesla, bugatti, koenigsegg
A Greek god or goddess|Hypnos|dionysus, hephaestus, persephone
A language|Esperanto|latin, icelandic, swahili
A shape|Möbius strip=mobius strip=mobius|rhombus, trapezoid, dodecahedron
A dance|Lindy hop|macarena, flamenco, foxtrot
Something with wheels|Penny farthing|roller skates, shopping cart
Something cold|Absolute zero|liquid nitrogen, my ex=ex=your ex
Something round|Porthole|earth, pizza, wheel
Something you do at bedtime or while asleep|Sleepwalk=sleepwalking|dream, snore, count sheep
Something with a blade that spins|Dentist drill=dental drill|helicopter, blender, beyblade
Something you plug in|Theremin|bathtub, electric car
Something you can break|Fourth wall=the fourth wall|promise, heart, wind
Something you find in a bathroom|Tongue scraper|bidet, rubber duck, plunger
Something people collect|Thimbles=thimble|dust, debt, taxes
Something with a tail|Comet|kite, coin, tadpole
Something sticky|Birdlime|situation, gecko, spider web
Something found in a hospital|Iron lung|vending machine, gift shop, jello
Something you can climb|Beanstalk|corporate ladder, everest, social ladder
Something you find at an airport|Sniffer dog=drug dog=beagle|control tower, duty free
Something with teeth|Pinking shears|zipper, comb, gear
Something that flies|Flying squirrel|time, superman, frisbee
A superpower|Talking to squirrels=squirrel powers|invisibility, telekinesis, teleportation
Something in a school|Dunce cap=dunce hat|skeleton, janitor, bunsen burner
A pizza chain or fast food restaurant|Long John Silver's=long john silvers|white castle, in n out, arbys
A cartoon character|Snagglepuss|courage, johnny bravo, betty boop
Something in a wallet or purse|Moth=moths|condom, lint, lottery ticket
An extreme or unusual sport|Extreme ironing|base jumping, quidditch, cheese rolling
Something made of paper|Wasp nest=hornets nest|origami, money, papier mache
Something you can ride|Sandworm|wave, unicorn, magic carpet
Something red|Uluru=ayers rock|mars, blood, clifford
Something yellow|Tour de France jersey=yellow jersey|submarine, pikachu, minion
Something you find in a garage|Tennis ball on a string=tennis ball|spider, workbench
Something you find on a farm|Weather vane|scarecrow, silo
Something people are afraid of|Long words=hippopotomonstrosesquippedaliophobia|clowns, holes, public speaking
Something you find at a wedding|Drunk uncle|ex, garter, chocolate fountain
Something you can catch|Leprechaun|feelings, a break, attention
Something that melts|Nazi=nazis in indiana jones|heart, wicked witch, brain
Something you use only once|Ejector seat|bullet, parachute
Something that makes a loud noise|Pistol shrimp|vuvuzela, howler monkey, thunder
Something that comes in a pair|Castanets|dice, twins, lungs
Something you see in the sky|Bat signal|northern lights, ufo, superman
Something at the circus|Flea circus=fleas|tightrope, bearded lady, human cannonball
Something you find in a fridge|Nail polish|baking soda, light, batteries
A country's traditional or national dish|Bunny chow|haggis, poutine, goulash
A TV show from any time|The Littlest Hobo=littlest hobo|the wire, twin peaks, seinfeld
A country in Africa|Lesotho|madagascar, djibouti, zimbabwe
A country in Asia|Bhutan|kazakhstan, mongolia, kyrgyzstan
A country in Europe|San Marino|liechtenstein, luxembourg, moldova
A country in North America|Saint Kitts and Nevis|belize, haiti
A country in South America|Suriname|uruguay, guyana
A country in Oceania|Tuvalu|fiji, papua new guinea
An island country|Kiribati|madagascar, malta, sri lanka
A country with no coast|Eswatini|switzerland, mongolia, chad
A country that starts with S|San Marino|sweden, singapore, sri lanka
A country that starts with M|Micronesia|madagascar, malta, mongolia
A country that starts with B|Burkina Faso|bhutan, belarus, botswana
A country that starts with C|Comoros|chad, cyprus, croatia
A country that ends in A|Antigua and Barbuda|kenya, mongolia, estonia
A country whose name has five letters or fewer|Palau|chad, fiji, peru
A capital city in Europe|Podgorica|reykjavik, tallinn, bratislava
A capital city in Asia|Thimphu|ulaanbaatar, astana, hanoi
A capital city in Africa|Ouagadougou|nairobi, addis ababa, antananarivo
A capital city in the Americas|Paramaribo|montevideo, tegucigalpa, bogota
A US state|Rhode Island|delaware, wyoming
A US state capital|Montpelier|juneau, pierre, boise
A US state that ends in A|West Virginia|alaska, iowa
A US state that starts with M or N|New Hampshire|montana, nebraska
A chemical element|Praseodymium|tungsten, plutonium, krypton
An element that does not end in -IUM|Antimony|tungsten, xenon, bismuth
A US president|Chester A. Arthur|millard fillmore, taft`
};
