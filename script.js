"use strict";

// Dataset: commonly accepted invention / introduction years.
// All years are distinct to avoid tied pairs; contested items are omitted.
const INVENTIONS = [
  { name: "Paper", year: 105,
    source: "Encyclopaedia Britannica, 'Paper'",
    yearNote: "Year Cai Lun, a Chinese court official, is traditionally credited with presenting papermaking to the emperor; paper itself existed in China earlier, so 105 is the conventional date." },
  { name: "Gunpowder", year: 1044,
    source: "Encyclopaedia Britannica, 'Gunpowder'",
    yearNote: "Year of the earliest surviving written gunpowder formula, in the Chinese military manual Wujing Zongyao; Chinese alchemists had known the mixture earlier." },
  { name: "Magnetic Compass", year: 1190,
    source: "Encyclopaedia Britannica, 'Compass'",
    yearNote: "Year Alexander Neckam gave the first clear European description of a magnetic compass used for navigation; Chinese writers had described the needle compass a century earlier." },
  { name: "Eyeglasses", year: 1286,
    source: "Encyclopaedia Britannica, 'Eyeglasses'",
    yearNote: "Approximate year of the earliest clear references to spectacles in Italy (c. 1286); the individual inventor is unknown." },
  { name: "Printing Press", year: 1440,
    source: "Encyclopaedia Britannica, 'Johannes Gutenberg'",
    yearNote: "Year Gutenberg's movable-type printing system was developed in Mainz; the date is approximate (c. 1440), as no single dated document marks it." },
  { name: "Compound Microscope", year: 1590,
    source: "Encyclopaedia Britannica, 'Microscope'",
    yearNote: "Approximate year (c. 1590) the first compound microscope was made in the Netherlands, credited to Hans and Zacharias Janssen; the attribution is genuinely contested." },
  { name: "Telescope", year: 1608,
    source: "Encyclopaedia Britannica, 'Telescope'",
    yearNote: "Year Hans Lippershey applied for a patent in the Netherlands; priority is genuinely contested with Jacob Metius and Zacharias Janssen." },
  { name: "Mechanical Calculator", year: 1642,
    source: "Science Museum Group — Pascaline mechanical calculator",
    yearNote: "Year Blaise Pascal began building his Pascaline, a geared calculator that added and subtracted for his father's tax work." },
  { name: "Barometer", year: 1643,
    source: "Encyclopaedia Britannica, 'Barometer'",
    yearNote: "Year Evangelista Torricelli performed his mercury-tube experiment in Florence, producing the first barometer." },
  { name: "Pendulum Clock", year: 1656,
    source: "Encyclopaedia Britannica, 'Clock'",
    yearNote: "Year Christiaan Huygens designed the pendulum clock (built in 1657), the first timekeeper accurate to minutes per day." },
  { name: "Pressure Cooker", year: 1679,
    source: "Science Museum Group — Denis Papin's steam digester",
    yearNote: "Year Denis Papin demonstrated his steam digester in London, a sealed vessel that cooked under pressure and included a safety valve." },
  { name: "Piano", year: 1700,
    source: "The Metropolitan Museum of Art, Heilbrunn Timeline — Bartolomeo Cristofori",
    yearNote: "Approximate year (c. 1700) Bartolomeo Cristofori built the first pianoforte in Florence; the earliest surviving Cristofori piano is dated 1720." },
  { name: "Steam Engine", year: 1712,
    source: "Science Museum, London — Newcomen engine collection",
    yearNote: "Year Thomas Newcomen's first atmospheric engine was installed at a Staffordshire colliery; Thomas Savery had patented a different steam pump earlier, in 1698." },
  { name: "Thermometer", year: 1714,
    source: "Encyclopaedia Britannica, 'Thermometer'",
    yearNote: "Year Daniel Fahrenheit built the first reliable mercury thermometer and introduced his temperature scale." },
  { name: "Sextant", year: 1731,
    source: "Royal Museums Greenwich — The sextant",
    yearNote: "Year John Hadley in England and Thomas Godfrey in America independently produced the first practical reflecting instruments (strictly octants) for navigation at sea." },
  { name: "Franklin Stove", year: 1742,
    source: "The Franklin Institute — Franklin Stove",
    yearNote: "Year Benjamin Franklin designed his metal-lined fireplace insert in Philadelphia, which heated rooms far more efficiently than an open fire." },
  { name: "Lightning Rod", year: 1752,
    source: "Encyclopaedia Britannica, 'Lightning rod'",
    yearNote: "Year of Benjamin Franklin's famous kite experiment and his published design for a pointed lightning rod to protect buildings." },
  { name: "Marine Chronometer", year: 1759,
    source: "Royal Museums Greenwich — John Harrison's marine timekeepers",
    yearNote: "Year John Harrison completed his H4 marine timekeeper in London; its sea trial to Jamaica in 1761-62 proved a clock could keep longitude." },
  { name: "Spinning Jenny", year: 1764,
    source: "Encyclopaedia Britannica, 'Spinning jenny'",
    yearNote: "Year James Hargreaves invented the multi-spindle spinning jenny in Lancashire; he patented it in 1770." },
  { name: "Submarine", year: 1776,
    source: "Smithsonian National Museum of American History — Bushnell's Turtle submarine",
    yearNote: "Year David Bushnell's Turtle, a one-man hand-powered submersible, made the first submarine attack, against HMS Eagle in New York Harbour." },
  { name: "Spinning Mule", year: 1779,
    source: "Encyclopaedia Britannica, 'Spinning mule'",
    yearNote: "Year Samuel Crompton invented the spinning mule in England, combining features of the spinning jenny and the water frame to spin strong, fine yarn." },
  { name: "Hot Air Balloon", year: 1783,
    source: "Smithsonian National Air and Space Museum — Montgolfier ballooning history",
    yearNote: "Year of the Montgolfier brothers' first public demonstration and, later that year, the first untethered manned free flight." },
  { name: "Power Loom", year: 1785,
    source: "Science Museum, London — Cartwright's power loom",
    yearNote: "Year Edmund Cartwright patented his first power loom in Britain, mechanising weaving; practical success took decades of improvement." },
  { name: "Gas Lighting", year: 1792,
    source: "Science Museum, London — William Murdoch and gas lighting",
    yearNote: "Year William Murdoch first lit his Cornish home with coal gas, the first practical use of gas lighting." },
  { name: "Cotton Gin", year: 1794,
    source: "Smithsonian National Museum of American History — Eli Whitney cotton gin",
    yearNote: "Year Eli Whitney received his US patent for the cotton gin, which separated seeds from cotton fibre far faster than by hand." },
  { name: "Vaccination", year: 1796,
    source: "Encyclopaedia Britannica, 'Vaccine'",
    yearNote: "Year Edward Jenner inoculated James Phipps with cowpox and showed it protected him against smallpox, founding vaccination." },
  { name: "Parachute", year: 1797,
    source: "Smithsonian National Air and Space Museum — Parachute",
    yearNote: "Year André-Jacques Garnerin made the first successful parachute descent, releasing a balloon over Paris and landing safely under a canvas canopy." },
  { name: "Electric Battery", year: 1800,
    source: "Encyclopaedia Britannica, 'Battery'",
    yearNote: "Year Alessandro Volta announced the voltaic pile, the first device to produce a steady electric current." },
  { name: "Steam Locomotive", year: 1804,
    source: "Science Museum Group — Richard Trevithick and the Penydarren locomotive",
    yearNote: "Year Richard Trevithick's locomotive first hauled iron (and passengers) at Penydarren in Wales, the first full-scale working railway locomotive." },
  { name: "Steamboat", year: 1807,
    source: "Encyclopaedia Britannica, 'Steamboat'",
    yearNote: "Year Robert Fulton's Clermont made the first commercially successful steamboat voyage, from New York up the Hudson River to Albany." },
  { name: "Tin Can", year: 1810,
    source: "Science Museum Group — The tin can",
    yearNote: "Year Peter Durand received his British patent for preserving food in tin cans; commercial canneries followed within a few years." },
  { name: "Safety Lamp", year: 1815,
    source: "Science Museum, London — Davy safety lamp",
    yearNote: "Year Humphry Davy invented his miners' safety lamp, whose wire gauze stopped the flame igniting firedamp; George Stephenson produced a rival lamp the same year." },
  { name: "Stethoscope", year: 1816,
    source: "Encyclopaedia Britannica, 'Stethoscope'",
    yearNote: "Year René Laennec invented the stethoscope in Paris, first as a rolled tube of paper, to listen to a patient's chest." },
  { name: "Bicycle", year: 1817,
    source: "Encyclopaedia Britannica, 'Bicycle'",
    yearNote: "Year Karl Drais introduced his wooden draisine (running machine) in Mannheim; pedals were only added in the 1860s." },
  { name: "Electromagnet", year: 1825,
    source: "Science Museum, London — Sturgeon's electromagnet",
    yearNote: "Year William Sturgeon built the first practical electromagnet in England, a varnished iron bar that could lift many times its own weight." },
  { name: "Photography", year: 1826,
    source: "Encyclopaedia Britannica, 'History of photography'",
    yearNote: "Year of Nicéphore Niépce's earliest surviving camera photograph (sometimes dated 1827), made with an exposure lasting many hours." },
  { name: "Matches", year: 1827,
    source: "Encyclopaedia Britannica, 'Match'",
    yearNote: "Year John Walker began selling his 'Friction Lights' in Stockton-on-Tees, England, the first matches that lit when struck against a rough surface." },
  { name: "Braille", year: 1829,
    source: "Encyclopaedia Britannica, 'Braille'",
    yearNote: "Year Louis Braille, blinded as a child, published his system of raised-dot reading and writing in France, adapted from a military night-writing code." },
  { name: "Lawn Mower", year: 1830,
    source: "Science Museum Group — Edwin Budding's lawn mower",
    yearNote: "Year Edwin Budding received his British patent for the first mechanical lawn mower, adapted from a cloth-trimming machine." },
  { name: "Electric Generator", year: 1831,
    source: "Science Museum, London — Faraday's disc generator",
    yearNote: "Year Michael Faraday built his disc generator in London, producing a continuous electric current from motion — the ancestor of all electric generators." },
  { name: "Mechanical Reaper", year: 1834,
    source: "Encyclopaedia Britannica, 'Reaper'",
    yearNote: "Year Cyrus McCormick patented his horse-drawn mechanical reaper in Virginia, transforming grain harvesting." },
  { name: "Revolver", year: 1836,
    source: "Encyclopaedia Britannica, 'Revolver'",
    yearNote: "Year Samuel Colt received his US patent for a revolver with a rotating cylinder." },
  { name: "Telegraph", year: 1837,
    source: "Encyclopaedia Britannica, 'Telegraph'",
    yearNote: "Year of the Cooke and Wheatstone patent in Britain, with Samuel Morse developing his system in the US in parallel; the first US line opened in 1844, so credit is shared and partly contested." },
  { name: "Fuel Cell", year: 1839,
    source: "Encyclopaedia Britannica, 'Fuel cell'",
    yearNote: "Year William Grove demonstrated the first fuel cell in London, combining hydrogen and oxygen over platinum electrodes to produce electricity." },
  { name: "Fax Machine", year: 1843,
    source: "Encyclopaedia Britannica, 'Fax machine'",
    yearNote: "Year Alexander Bain patented his 'Electric Printing Telegraph' in Britain, the first design for sending pictures over wires — the original fax machine." },
  { name: "Vulcanised Rubber", year: 1844,
    source: "Encyclopaedia Britannica, 'Vulcanization'",
    yearNote: "Year Charles Goodyear received his US patent for vulcanisation, heating rubber with sulphur to make it durable; Thomas Hancock had patented a similar process in Britain in 1843." },
  { name: "Sewing Machine", year: 1846,
    source: "Smithsonian National Museum of American History — Elias Howe sewing machine patent model",
    yearNote: "Year Elias Howe received his US patent for a lockstitch machine; earlier machines existed (notably Thimonnier's, 1830) and Singer's improvements followed in 1851." },
  { name: "Safety Pin", year: 1849,
    source: "Smithsonian Lemelson Center — Walter Hunt",
    yearNote: "Year Walter Hunt patented the safety pin in New York, famously designing it in an afternoon to settle a small debt." },
  { name: "Hypodermic Syringe", year: 1853,
    source: "Science Museum, London — Hypodermic syringe",
    yearNote: "Year Charles Pravaz in France and Alexander Wood in Scotland independently developed practical hypodermic syringes for injecting medicine under the skin." },
  { name: "Bunsen Burner", year: 1855,
    source: "Encyclopaedia Britannica, 'Bunsen burner'",
    yearNote: "Year Robert Bunsen and Peter Desaga developed the laboratory gas burner in Heidelberg that still bears Bunsen's name." },
  { name: "Bessemer Process", year: 1856,
    source: "Encyclopaedia Britannica, 'Bessemer process'",
    yearNote: "Year Henry Bessemer patented his process for making steel by blowing air through molten iron, the first cheap mass production of steel." },
  { name: "Elevator", year: 1857,
    source: "Encyclopaedia Britannica, 'Elevator'",
    yearNote: "Year the first successful passenger elevator was installed in New York's Haughwout Building, using Elisha Otis's safety brake of 1852." },
  { name: "Internal Combustion Engine", year: 1860,
    source: "Encyclopaedia Britannica, 'Internal-combustion engine'",
    yearNote: "Year Étienne Lenoir built the first commercially successful internal combustion engine, a gas-fuelled design sold for stationary work." },
  { name: "Pasteurization", year: 1864,
    source: "Encyclopaedia Britannica, 'Pasteurization'",
    yearNote: "Year Louis Pasteur showed that gently heating wine prevented spoilage by microbes; the process was soon applied to beer and milk." },
  { name: "Dynamite", year: 1867,
    source: "NobelPrize.org — Alfred Nobel and dynamite",
    yearNote: "Year Alfred Nobel patented dynamite in Sweden, nitroglycerin stabilised in kieselguhr so it could be handled safely." },
  { name: "Typewriter", year: 1868,
    source: "Smithsonian National Museum of American History — Sholes and Glidden typewriter",
    yearNote: "Year Christopher Sholes and Carlos Glidden received their US patent; the first commercial model was produced by Remington in 1873." },
  { name: "Celluloid", year: 1869,
    source: "Smithsonian National Museum of American History — Celluloid",
    yearNote: "Year John Wesley Hyatt patented celluloid in the US, the first semi-synthetic plastic, initially developed as a substitute for ivory in billiard balls." },
  { name: "Jeans", year: 1873,
    source: "Smithsonian National Museum of American History — Levi Strauss jeans",
    yearNote: "Year Levi Strauss and Jacob Davis received their US patent for riveted denim work trousers in San Francisco — the original blue jeans." },
  { name: "Barbed Wire", year: 1874,
    source: "Encyclopaedia Britannica, 'Barbed wire'",
    yearNote: "Year Joseph Glidden received his US patent for barbed wire, which transformed fencing on the American plains." },
  { name: "Telephone", year: 1876,
    source: "Encyclopaedia Britannica, 'Telephone'",
    yearNote: "Year Alexander Graham Bell's US patent was granted; priority is genuinely contested — Elisha Gray filed a caveat the same day and Antonio Meucci had demonstrated voice devices earlier." },
  { name: "Phonograph", year: 1877,
    source: "National Park Service — Thomas Edison National Historical Park, phonograph history",
    yearNote: "Year Edison first demonstrated recording and playing back sound on tinfoil; his patent was filed in December 1877 and granted in 1878." },
  { name: "Light Bulb", year: 1879,
    source: "Smithsonian National Museum of American History — Edison incandescent lamp",
    yearNote: "Year Edison demonstrated a practical, long-lasting incandescent lamp (October 1879); Joseph Swan had demonstrated a lamp in England in 1878, so credit is partly parallel and was contested in court." },
  { name: "Steam Turbine", year: 1884,
    source: "Encyclopaedia Britannica, 'Steam turbine'",
    yearNote: "Year Charles Parsons patented his steam turbine in England, far more efficient than piston steam engines; turbines still generate most of the world's electricity." },
  { name: "Automobile", year: 1885,
    source: "Encyclopaedia Britannica, 'Automobile'",
    yearNote: "Year Karl Benz built the Patent-Motorwagen, the first purpose-built automobile; its patent was granted in January 1886." },
  { name: "Dishwasher", year: 1886,
    source: "Smithsonian National Museum of American History — Josephine Cochrane dishwasher",
    yearNote: "Year Josephine Cochrane received her US patent for the first practical dishwashing machine, designed to protect her fine china." },
  { name: "Induction Motor", year: 1888,
    source: "Smithsonian National Museum of American History — Tesla induction motor",
    yearNote: "Year Nikola Tesla received his US patents for the alternating-current induction motor, a foundation of modern power systems." },
  { name: "Tabulating Machine", year: 1890,
    source: "Smithsonian National Museum of American History — Hollerith tabulating machine",
    yearNote: "Year Herman Hollerith's punched-card tabulating machines were used to process the US Census, cutting years off the count." },
  { name: "Movie Camera", year: 1891,
    source: "Smithsonian National Museum of American History — Edison Kinetograph",
    yearNote: "Year Thomas Edison's laboratory, led by William Dickson, filed the patent for the Kinetograph movie camera (granted in 1893)." },
  { name: "Escalator", year: 1892,
    source: "Smithsonian National Museum of American History — Escalator",
    yearNote: "Year Jesse Reno patented his 'inclined elevator' in the US; the first working escalator was installed as a novelty ride at Coney Island in 1896." },
  { name: "Radio", year: 1895,
    source: "Encyclopaedia Britannica, 'Radio'",
    yearNote: "Year of Guglielmo Marconi's first wireless transmissions in Italy; Alexander Popov demonstrated a receiver in Russia the same year, and priority between early pioneers is genuinely contested." },
  { name: "Diesel Engine", year: 1897,
    source: "Encyclopaedia Britannica, 'Diesel engine'",
    yearNote: "Year Rudolf Diesel's first fully successful compression-ignition engine ran at Augsburg; his original patent dates to 1892." },
  { name: "Aspirin", year: 1899,
    source: "Encyclopaedia Britannica, 'Aspirin'",
    yearNote: "Year Bayer began marketing aspirin; Felix Hoffmann had synthesised pure acetylsalicylic acid at Bayer in 1897." },
  { name: "Zeppelin", year: 1900,
    source: "Encyclopaedia Britannica, 'Zeppelin'",
    yearNote: "Year Count Ferdinand von Zeppelin's first rigid airship, LZ 1, made its maiden flight over Lake Constance in Germany." },
  { name: "Vacuum Cleaner", year: 1901,
    source: "Science Museum, London — Hubert Cecil Booth vacuum cleaner",
    yearNote: "Year Hubert Cecil Booth patented his powered vacuum cleaner in Britain, a large machine that sucked dust through a filter." },
  { name: "Air Conditioning", year: 1902,
    source: "Encyclopaedia Britannica, 'Air-conditioning'",
    yearNote: "Year Willis Carrier designed the first modern electrical air-conditioning system, installed at a Brooklyn printing plant to control humidity." },
  { name: "Airplane", year: 1903,
    source: "Smithsonian National Air and Space Museum — 1903 Wright Flyer",
    yearNote: "Year of the Wright brothers' first sustained, controlled, powered flights at Kitty Hawk on 17 December 1903." },
  { name: "Vacuum Tube", year: 1904,
    source: "Encyclopaedia Britannica, 'Vacuum tube'",
    yearNote: "Year John Ambrose Fleming patented the first vacuum tube (the diode 'Fleming valve') in Britain, the component that launched electronics before the transistor." },
  { name: "Bakelite", year: 1907,
    source: "Smithsonian National Museum of American History — Bakelite",
    yearNote: "Year Leo Baekeland announced Bakelite in New York, the first fully synthetic plastic; his US patent was granted in 1909." },
  { name: "Geiger Counter", year: 1908,
    source: "Science Museum, London — Geiger counter",
    yearNote: "Year Hans Geiger developed his first radiation counter at Manchester; the improved Geiger-Muller tube followed in 1928." },
  { name: "Neon Lamp", year: 1910,
    source: "Encyclopaedia Britannica, 'Neon lamp'",
    yearNote: "Year Georges Claude displayed his neon discharge tubes at the Paris Motor Show, launching neon lighting and signage." },
  { name: "Zipper", year: 1913,
    source: "Encyclopaedia Britannica, 'Zipper'",
    yearNote: "Year Gideon Sundback developed the modern slide fastener in the US; his key patent was filed the following year and granted in 1917." },
  { name: "Traffic Light", year: 1914,
    source: "Smithsonian National Museum of American History — Traffic signal",
    yearNote: "Year the first electric traffic signal was installed in Cleveland, Ohio, with red and green lights; a yellow light followed in 1920." },
  { name: "Tank", year: 1916,
    source: "Encyclopaedia Britannica, 'Tank'",
    yearNote: "Year tanks were first used in battle, by the British at the Somme during the First World War, after secret development in 1915." },
  { name: "Sonar", year: 1918,
    source: "Encyclopaedia Britannica, 'Sonar'",
    yearNote: "Year the first practical active sonar systems (called ASDIC in Britain) were developed during the First World War to detect submarines." },
  { name: "Band-Aid", year: 1920,
    source: "Johnson & Johnson — Our history: Band-Aid Brand",
    yearNote: "Year Earle Dickson, a Johnson & Johnson employee, devised the adhesive bandage for his wife; Johnson & Johnson marketed it from 1921." },
  { name: "Insulin", year: 1921,
    source: "NobelPrize.org — Insulin (Nobel Prize in Physiology or Medicine 1923)",
    yearNote: "Year Frederick Banting and Charles Best isolated insulin at the University of Toronto; the first patient was treated in January 1922." },
  { name: "Liquid-Fuel Rocket", year: 1926,
    source: "Smithsonian National Air and Space Museum — Robert Goddard's first liquid-propellant rocket",
    yearNote: "Year Robert Goddard launched the first liquid-fuel rocket at Auburn, Massachusetts; the flight lasted 2.5 seconds." },
  { name: "Television", year: 1927,
    source: "Encyclopaedia Britannica, 'Television'",
    yearNote: "Year Philo Farnsworth made the first fully electronic television transmission; John Logie Baird had demonstrated a mechanical system earlier (1925–26), so 'first' depends on electronic vs mechanical." },
  { name: "Penicillin", year: 1928,
    source: "NobelPrize.org — Penicillin (Nobel Prize in Physiology or Medicine 1945)",
    yearNote: "Year Alexander Fleming noticed a Penicillium mould killing bacteria at St Mary's Hospital, London; its development into a drug came in 1940-41." },
  { name: "Frozen Food", year: 1930,
    source: "Encyclopaedia Britannica, 'Birdseye, Clarence'",
    yearNote: "Year Clarence Birdseye's quick-frozen foods first went on retail sale in Springfield, Massachusetts, using his fast-freezing process." },
  { name: "Electron Microscope", year: 1931,
    source: "Science Museum, London — Electron microscope",
    yearNote: "Year Max Knoll and Ernst Ruska built the first electron microscope in Berlin, using electron beams to magnify far beyond the limits of optical microscopes." },
  { name: "FM Radio", year: 1933,
    source: "Encyclopaedia Britannica, 'FM broadcasting'",
    yearNote: "Year Edwin Armstrong received his US patents for wideband FM radio, which offered far clearer sound than AM." },
  { name: "Nylon", year: 1935,
    source: "Encyclopaedia Britannica, 'Nylon'",
    yearNote: "Year Wallace Carothers' team at DuPont first synthesised nylon 66, the first fully synthetic fibre; it reached the market in 1939." },
  { name: "Jet Engine", year: 1937,
    source: "Science Museum, London — Frank Whittle and the jet engine",
    yearNote: "Year Frank Whittle's first turbojet engine ran on a test bench in England; Hans von Ohain developed a rival engine independently in Germany." },
  { name: "Photocopier", year: 1938,
    source: "Encyclopaedia Britannica, 'Photocopier'",
    yearNote: "Year Chester Carlson produced the first xerographic copy in Astoria, New York, the process later commercialised by Xerox." },
  { name: "Helicopter", year: 1939,
    source: "Smithsonian National Air and Space Museum — Sikorsky VS-300",
    yearNote: "Year Igor Sikorsky's VS-300 first flew (tethered, September 1939), pioneering the single-main-rotor layout that became standard; the Focke-Wulf Fw 61 had flown as a practical helicopter in 1936." },
  { name: "Nuclear Reactor", year: 1942,
    source: "Encyclopaedia Britannica, 'Chicago Pile-1'",
    yearNote: "Year Enrico Fermi's team achieved the first self-sustaining nuclear chain reaction in Chicago Pile-1, the world's first nuclear reactor." },
  { name: "Dialysis Machine", year: 1943,
    source: "Encyclopaedia Britannica, 'Dialysis'",
    yearNote: "Year Willem Kolff built the first successful dialysis machine in the occupied Netherlands, filtering blood through sausage casings wrapped around a rotating drum." },
  { name: "Electronic Computer (ENIAC)", year: 1945,
    source: "Computer History Museum — ENIAC",
    yearNote: "Year ENIAC, the first general-purpose electronic digital computer, was completed at the University of Pennsylvania; it was publicly unveiled in 1946." },
  { name: "Microwave Oven", year: 1946,
    source: "Encyclopaedia Britannica, 'Microwave oven'",
    yearNote: "A commonly listed invention year, but approximate: Percy Spencer's microwave-cooking discovery at Raytheon was in 1945, his patent was filed that year, and the first commercial Radarange arrived in 1947." },
  { name: "Transistor", year: 1947,
    source: "NobelPrize.org — Nobel Prize in Physics 1956 (Bardeen, Brattain and Shockley)",
    yearNote: "Year the first working transistor was demonstrated at Bell Labs in December 1947 by Bardeen and Brattain, with Shockley's junction design following." },
  { name: "Instant Camera", year: 1948,
    source: "Smithsonian National Museum of American History — Polaroid Land Camera",
    yearNote: "Year Edwin Land's Polaroid Model 95, the first instant-picture camera, went on sale in Boston." },
  { name: "Atomic Clock", year: 1949,
    source: "National Institute of Standards and Technology — The first atomic clock",
    yearNote: "Year the US National Bureau of Standards demonstrated the first atomic clock, based on ammonia molecules; caesium clocks followed in 1955." },
  { name: "Credit Card", year: 1950,
    source: "Encyclopaedia Britannica, 'Credit card'",
    yearNote: "Year the Diners Club card was first issued, the first multipurpose charge card usable at multiple merchants; single-store charge cards and plates existed earlier." },
  { name: "Pacemaker", year: 1952,
    source: "Science Museum, London — Pacemaker",
    yearNote: "Year Paul Zoll demonstrated the first successful external cardiac pacemaker in Boston; implantable pacemakers followed in 1958." },
  { name: "Solar Cell", year: 1954,
    source: "Encyclopaedia Britannica, 'Solar cell'",
    yearNote: "Year Bell Laboratories demonstrated the first practical silicon solar cell, converting sunlight into electricity at about 6 percent efficiency." },
  { name: "Velcro", year: 1955,
    source: "Smithsonian Lemelson Center — Velcro",
    yearNote: "Year George de Mestral received his Swiss patent for the hook-and-loop fastener he named Velcro, conceived in 1941 after burdock burrs stuck to his dog's fur." },
  { name: "Video Cassette Recorder", year: 1956,
    source: "Encyclopaedia Britannica, 'Videotape recorder'",
    yearNote: "Year Ampex introduced the VRX-1000, the first commercially successful videotape recorder, transforming television production." },
  { name: "Artificial Satellite", year: 1957,
    source: "Smithsonian National Air and Space Museum — Sputnik",
    yearNote: "Year the Soviet Union launched Sputnik 1, the first artificial satellite, beginning the space age." },
  { name: "Integrated Circuit", year: 1958,
    source: "NobelPrize.org — The integrated circuit (Nobel Prize in Physics 2000)",
    yearNote: "Year Jack Kilby demonstrated the first working integrated circuit at Texas Instruments; Robert Noyce developed a silicon version independently in 1959." },
  { name: "Hovercraft", year: 1959,
    source: "Science Museum, London — Hovercraft SR.N1",
    yearNote: "Year the SR.N1 hovercraft, built to Christopher Cockerell's design, made the first hovercraft crossing of the English Channel." },
  { name: "Laser", year: 1960,
    source: "Encyclopaedia Britannica, 'Laser'",
    yearNote: "Year Theodore Maiman operated the first working laser (a ruby laser) at Hughes Research Laboratories in May 1960; the underlying theory had been published by Schawlow and Townes in 1958." },
  { name: "LED", year: 1962,
    source: "Encyclopaedia Britannica, 'LED'",
    yearNote: "Year Nick Holonyak Jr demonstrated the first practical visible-light LED, a red diode, at General Electric." },
  { name: "Audio Cassette", year: 1963,
    source: "Encyclopaedia Britannica, 'Cassette tape'",
    yearNote: "Year Philips introduced the Compact Cassette in Europe, the tape format that made portable and home recording universal." },
  { name: "Computer Mouse", year: 1964,
    source: "Computer History Museum — Douglas Engelbart's mouse",
    yearNote: "Year Douglas Engelbart's team at SRI built the first computer mouse prototype; it was famously demonstrated in public in 1968." },
  { name: "Kevlar", year: 1965,
    source: "Science History Institute — Stephanie Kwolek",
    yearNote: "Year Stephanie Kwolek at DuPont discovered the polymer that became Kevlar, the aramid fibre later famous in bulletproof vests." },
  { name: "ATM", year: 1967,
    source: "Encyclopaedia Britannica, 'Automated teller machine'",
    yearNote: "Year Barclays installed the world's first cash machine at its Enfield branch in London, from a design by John Shepherd-Barron's team." },
  { name: "Dynamic RAM", year: 1968,
    source: "Computer History Museum — DRAM (Robert Dennard)",
    yearNote: "Year Robert Dennard's US patent for dynamic random-access memory (DRAM) was granted — it had been filed in 1967 while he was at IBM; DRAM became the standard memory in computers." },
  { name: "Internet (ARPANET)", year: 1969,
    source: "DARPA — ARPANET historical overview",
    yearNote: "Year ARPANET's first host-to-host connection was made (29 October 1969), with four nodes by December; this is the forerunner network, not the modern Internet, which dates to the TCP/IP standard of 1983." },
  { name: "Optical Fibre", year: 1970,
    source: "Encyclopaedia Britannica, 'Fiber optics'",
    yearNote: "Year Corning Glass researchers produced the first low-loss optical fibre in the US, making fibre-optic communication practical." },
  { name: "Email", year: 1971,
    source: "Internet Hall of Fame — Ray Tomlinson, inductee biography",
    yearNote: "Year Ray Tomlinson sent the first networked email between two machines on ARPANET and chose the @ sign; mailbox programs on single time-shared machines existed from about 1965." },
  { name: "Video Game Console", year: 1972,
    source: "Smithsonian National Museum of American History — Ralph Baer and the Magnavox Odyssey",
    yearNote: "Year the Magnavox Odyssey, the first home video game console, was released; Ralph Baer's 'Brown Box' prototype dated from 1967–68." },
  { name: "Mobile Phone", year: 1973,
    source: "Encyclopaedia Britannica, 'Cellular telephone'",
    yearNote: "Year Motorola's Martin Cooper made the first handheld mobile phone call (3 April 1973); the first commercial handheld phone, the DynaTAC, followed in 1983." },
  { name: "Barcode", year: 1974,
    source: "Smithsonian National Museum of American History — The barcode",
    yearNote: "Year a pack of chewing gum became the first product scanned with a UPC barcode, at a supermarket in Troy, Ohio; the barcode itself was patented in 1952." },
  { name: "Personal Computer", year: 1975,
    source: "Computer History Museum — MITS Altair 8800",
    yearNote: "Year the MITS Altair 8800 kit computer was introduced (January 1975), widely credited with starting the personal computer era; earlier machines such as the Xerox Alto (1973) were not sold to the public." },
  { name: "MRI Scanner", year: 1977,
    source: "NobelPrize.org — MRI (Nobel Prize in Physiology or Medicine 2003)",
    yearNote: "Year Raymond Damadian's team produced the first MRI scan of a human body; Paul Lauterbur and Peter Mansfield later made the technique practical." },
  { name: "GPS", year: 1978,
    source: "Smithsonian National Air and Space Museum — Time and Navigation: GPS",
    yearNote: "Year the first NAVSTAR GPS satellite was launched; the system was declared fully operational in 1995." },
  { name: "Spreadsheet", year: 1979,
    source: "Computer History Museum — VisiCalc",
    yearNote: "Year VisiCalc, the first electronic spreadsheet, was released for the Apple II; it turned the personal computer into a business tool." },
  { name: "Post-it Note", year: 1980,
    source: "Smithsonian Lemelson Center — Post-it Note",
    yearNote: "Year 3M launched the Post-it Note across the US, after Art Fry used Spencer Silver's weak adhesive to make a bookmark that stayed put." },
  { name: "Space Shuttle", year: 1981,
    source: "Smithsonian National Air and Space Museum — Space Shuttle programme",
    yearNote: "Year NASA's Columbia made the first Space Shuttle flight, becoming the first reusable crewed spacecraft." },
  { name: "Compact Disc", year: 1982,
    source: "Encyclopaedia Britannica, 'Compact disc'",
    yearNote: "Year the compact disc was commercially launched in Japan by Sony and Philips, beginning with the CDP-101 player." },
  { name: "3D Printing", year: 1984,
    source: "Encyclopaedia Britannica, '3D printing'",
    yearNote: "Year Chuck Hull filed the patent for stereolithography, the first 3D printing process; the patent was granted in 1986." },
  { name: "World Wide Web", year: 1989,
    source: "CERN — 'The birth of the Web'",
    yearNote: "Year Tim Berners-Lee proposed the Web at CERN (March 1989); the first website and browser followed in 1990–91." },
  { name: "Hubble Space Telescope", year: 1990,
    source: "NASA — Hubble Space Telescope",
    yearNote: "Year the Hubble Space Telescope was launched into Earth orbit, giving astronomy images far sharper than any ground-based telescope of its time." },
  { name: "Lithium-Ion Battery", year: 1991,
    source: "NobelPrize.org — Lithium-ion batteries (Nobel Prize in Chemistry 2019)",
    yearNote: "Year Sony commercialised the first lithium-ion battery, building on research by Goodenough, Whittingham and Yoshino in the 1970s-80s." },
  { name: "Web Browser", year: 1993,
    source: "Computer History Museum — Mosaic web browser",
    yearNote: "Year Marc Andreessen and Eric Bina released Mosaic at the University of Illinois, the browser that popularised the World Wide Web." },
  { name: "DVD", year: 1995,
    source: "Encyclopaedia Britannica, 'DVD'",
    yearNote: "Year the DVD format was announced by a consortium of electronics companies; players and discs launched in 1996-97." },
  { name: "Wi-Fi", year: 1997,
    source: "Encyclopaedia Britannica, 'Wi-Fi'",
    yearNote: "Year the first IEEE 802.11 wireless networking standard was released, the technology later branded Wi-Fi; the Wi-Fi Alliance formed in 1999." },
  { name: "Google Search", year: 1998,
    source: "Encyclopaedia Britannica, 'Google'",
    yearNote: "Year Larry Page and Sergey Brin founded Google and launched its search engine from Stanford, ranking pages by their links." },
  { name: "Bluetooth", year: 1999,
    source: "Bluetooth Special Interest Group — The history of Bluetooth",
    yearNote: "Year the Bluetooth 1.0 specification was released, standardising short-range wireless links between devices." },
  { name: "Graphene", year: 2004,
    source: "NobelPrize.org — Graphene (Nobel Prize in Physics 2010)",
    yearNote: "Year Andre Geim and Konstantin Novoselov isolated graphene at the University of Manchester, a single layer of carbon atoms with remarkable properties." },
  { name: "iPhone", year: 2007,
    source: "Apple Inc. press release, 'Apple Reinvents the Phone with iPhone', 9 January 2007",
    yearNote: "Year the first iPhone was announced by Steve Jobs in January 2007 and released in June 2007." },
  { name: "Large Hadron Collider", year: 2008,
    source: "CERN — Large Hadron Collider",
    yearNote: "Year the Large Hadron Collider at CERN circulated its first particle beams, becoming the world's largest and most powerful particle accelerator." },
  { name: "Bitcoin", year: 2009,
    source: "Encyclopaedia Britannica, 'Bitcoin'",
    yearNote: "Year the Bitcoin network launched, following Satoshi Nakamoto's 2008 paper describing a decentralised digital currency." },
  { name: "CRISPR Gene Editing", year: 2012,
    source: "NobelPrize.org — CRISPR/Cas9 (Nobel Prize in Chemistry 2020)",
    yearNote: "Year Jennifer Doudna, Emmanuelle Charpentier and colleagues showed that CRISPR-Cas9 could be programmed to cut DNA at chosen places." },
  { name: "Cultured Meat", year: 2013,
    source: "Encyclopaedia Britannica, 'Cultured meat'",
    yearNote: "Year the first lab-grown beef burger, produced by Mark Post's team in the Netherlands, was cooked and tasted in London." },
  { name: "Reusable Rocket", year: 2015,
    source: "NASA — SpaceX Falcon 9 first-stage landing, 2015",
    yearNote: "Year SpaceX first landed an orbital rocket's first stage intact, the milestone that made routine booster reuse practical." },
  { name: "Quantum Computer", year: 2019,
    source: "Encyclopaedia Britannica, 'Quantum computing'",
    yearNote: "Year Google announced its Sycamore processor had achieved quantum supremacy, a claim IBM researchers disputed; the year stands as the field's public milestone." },
  { name: "mRNA Vaccine", year: 2020,
    source: "NobelPrize.org — mRNA vaccines (Nobel Prize in Physiology or Medicine 2023)",
    yearNote: "Year the first mRNA vaccines, against COVID-19, were authorised and deployed, using messenger RNA to instruct cells to make a viral protein." },
  { name: "Nuclear Fusion Ignition", year: 2022,
    source: "Lawrence Livermore National Laboratory — Fusion ignition breakthrough",
    yearNote: "Year the National Ignition Facility in California achieved fusion ignition, producing more fusion energy than the laser energy delivered to the fuel pellet." }
];

// Six rounds per run since inc-041 (the harder daily); earlier
// 10-round Daily records remain valid history in the stats panel.
const TOTAL_ROUNDS = 6;

// --- Daily mode: seeded PRNG (mulberry32) seeded from the local calendar date ---

// Small, self-contained PRNG: same seed always yields the same sequence.
function mulberry32(seed) {
  let state = seed >>> 0;
  return function () {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Hash a "YYYY-MM-DD" date string into a 32-bit seed (FNV-1a style).
function seedFromDate(dateString) {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < dateString.length; i++) {
    hash ^= dateString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Local calendar date as "YYYY-MM-DD" (not UTC, so the puzzle rolls over at local midnight).
function getTodayDateString(date) {
  const d = date || new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

let round, score, streak, bestStreak, currentPair, usedPairKeys, answered;
let mode = "free"; // "daily" or "free"
let dailyDate = null;
let runPairs = null; // pre-generated pairs for Daily mode; null in Free Play

function pairKey(a, b) {
  return [a.name, b.name].sort().join("|");
}

// Pick a pair using rng (a function returning [0,1), e.g. Math.random or mulberry32()).
// Invariants: never a self-pair, never a pair already used in this run.
// If usedItems (a Set of names) is given, items in it are also rejected —
// Daily generation passes one so no item repeats anywhere within a puzzle.
// Fallback rule (deterministic): if 1000 random attempts find no valid
// pair, scan the dataset in order and take the first two items that are
// not in usedItems and whose pair is not in used. With 29 items and
// 10 pairs (20 items) a valid pair always exists, so generation always
// yields exactly 10 pairs; the fallback only guarantees termination.
function pickPairWithRng(rng, used, usedItems) {
  const itemUsed = item => (usedItems ? usedItems.has(item.name) : false);
  let a = null, b = null, key = null;
  for (let attempt = 0; attempt < 1000; attempt++) {
    const ca = INVENTIONS[Math.floor(rng() * INVENTIONS.length)];
    const cb = INVENTIONS[Math.floor(rng() * INVENTIONS.length)];
    if (ca === cb || itemUsed(ca) || itemUsed(cb)) continue;
    const k = pairKey(ca, cb);
    if (used.has(k)) continue;
    a = ca; b = cb; key = k;
    break;
  }
  if (a === null) {
    const avail = INVENTIONS.filter(item => !itemUsed(item));
    outer:
    for (let i = 0; i < avail.length; i++) {
      for (let j = i + 1; j < avail.length; j++) {
        const k = pairKey(avail[i], avail[j]);
        if (!used.has(k)) { a = avail[i]; b = avail[j]; key = k; break outer; }
      }
    }
  }
  if (a === null) throw new Error("pickPairWithRng: no valid pair available");
  used.add(key);
  if (usedItems) { usedItems.add(a.name); usedItems.add(b.name); }
  // Randomise left/right order
  return rng() < 0.5 ? [a, b] : [b, a];
}

// --- Free Play difficulty bands (inc-017, v2 step 1) ---
// [Adapted from a Claude draft — see report for what changed.]
// Daily mode never touches any of this: it serves runPairs from the
// frozen schedule. The difficulty choice is a plain variable, reset to
// Standard on every page load and never stored.
let difficulty = "standard";

// The band of a pair, from the absolute gap between its years:
// Easy >= 100, Standard 40-99, Hard < 40.
function difficultyBand(itemA, itemB) {
  const gap = Math.abs(itemA.year - itemB.year);
  if (gap >= 100) return "easy";
  if (gap >= 40) return "standard";
  return "hard";
}

// Every pair from a pool of items (dataset order, i < j).
function poolPairs(pool) {
  const out = [];
  for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) out.push([pool[i], pool[j]]);
  }
  return out;
}

// --- Themes (inc-019, v2 step 3) ---
// [Selector layout and the single-pair fallback refinement adapted from
// a Claude draft — see report.] Themes are named lists of dataset item
// NAMES only (no dataset field is added). "all" is the default and means
// the whole dataset, not the union of the themes.
const THEMES = {
  computing: { label: "Computing & Communication", items: ["Mechanical Calculator", "Telegraph", "Typewriter", "Telephone", "Tabulating Machine", "Radio", "Television", "FM Radio", "Photocopier", "Electronic Computer (ENIAC)", "Transistor", "Integrated Circuit", "Computer Mouse", "Internet (ARPANET)", "Email", "Video Game Console", "Mobile Phone", "Personal Computer", "World Wide Web", "Web Browser", "Google Search", "Wi-Fi", "Bluetooth", "iPhone", "Quantum Computer"] },
  transport: { label: "Transport", items: ["Submarine", "Hot Air Balloon", "Steam Locomotive", "Steamboat", "Bicycle", "Elevator", "Internal Combustion Engine", "Automobile", "Diesel Engine", "Zeppelin", "Airplane", "Traffic Light", "Tank", "Liquid-Fuel Rocket", "Jet Engine", "Helicopter", "Artificial Satellite", "Hovercraft", "GPS", "Space Shuttle", "Reusable Rocket"] },
  home: { label: "Home & Everyday", items: ["Paper", "Eyeglasses", "Piano", "Franklin Stove", "Gas Lighting", "Tin Can", "Safety Pin", "Sewing Machine", "Lawn Mower", "Light Bulb", "Dishwasher", "Vacuum Cleaner", "Neon Lamp", "Zipper", "Nylon", "Air Conditioning", "Microwave Oven", "Frozen Food", "Credit Card", "Post-it Note", "ATM", "Barcode", "LED"] },
  science: { label: "Science & Measurement", items: ["Magnetic Compass", "Compound Microscope", "Telescope", "Barometer", "Pendulum Clock", "Thermometer", "Sextant", "Marine Chronometer", "Lightning Rod", "Electric Battery", "Electromagnet", "Bunsen Burner", "Sonar", "Geiger Counter", "Atomic Clock", "Laser", "Solar Cell", "MRI Scanner", "Graphene", "Nuclear Fusion Ignition"] },
};

// Session-only theme choice, exactly like difficulty: a plain variable,
// never stored. Daily never reads it.
let theme = "all";

// The dataset items belonging to a theme, in dataset order.
// Returns null for "all" (no restriction — the whole dataset).
function themeItems(themeId) {
  if (!themeId || themeId === "all" || !THEMES[themeId]) return null;
  const wanted = new Set(THEMES[themeId].items);
  return INVENTIONS.filter(item => wanted.has(item.name));
}

// A pair is in a theme only if BOTH items are.
function pairInTheme(pair, themeId) {
  const items = themeItems(themeId);
  if (!items) return true;
  const names = new Set(items.map(item => item.name));
  return names.has(pair[0].name) && names.has(pair[1].name);
}

// --- Practice mode (inc-018, v2 step 2) ---
// [Adapted from a Claude draft — see report for what changed.]
// Practice is endless, unscored and unrecorded: its tally lives only in
// this variable, is reset on every Practice start, and is never written
// to any storage key.
let practiceTally = { played: 0, correct: 0 };
// The current Daily run's answers (inc-065): {pick, correct} per
// answered round, mirrored to the in-progress record at tap time.
let dailyAnswers = [];
let dailyProgressActive = false;
// Elapsed-time accounting for the in-progress record: a base of
// milliseconds banked by earlier segments (and earlier page loads)
// plus the segment that started when this page resumed the run. The
// closed-page interval is never folded in, so it is never counted.
let runElapsedBaseMs = 0;
let runSegmentStartMs = null;
function currentRunElapsedMs() {
  return runElapsedBaseMs + (runSegmentStartMs === null ? 0 : Math.max(0, Date.now() - runSegmentStartMs));
}
function persistDailyProgress() {
  if (mode !== "daily" || !dailyProgressActive || !dailyDate) return;
  saveDailyProgress(gameStorage(), dailyDate, dailyAnswers, currentRunElapsedMs());
}
// --- Answered-rounds strip (inc-067) ---
// One settled mini-entry per answered round, in the wall-label idiom:
// both names with their years in dealt order, the picked item marked,
// the earlier item starred (as the reveal badges it), and the round's
// verdict. Pure, so a reload-resume rebuild renders identically.
function buildRoundStripHTML(history) {
  if (!history || !history.length) return "";
  return history.map((entry, i) => {
    const a = entry.pair[0], b = entry.pair[1];
    const earlierIdx = a.year <= b.year ? 0 : 1;
    const item = (it, idx) =>
      `<span class="rs-item${idx === entry.pick ? " picked" : ""}">${escapeHTML(it.name)} <span class="rs-year">${it.year}</span>${idx === earlierIdx ? ' <span class="rs-star" aria-hidden="true">\u2605</span>' : ""}</span>`;
    return `<div class="rs-entry ${entry.correct ? "ok" : "no"}"><span class="rs-round">${i + 1}</span>${item(a, 0)}<span class="rs-sep" aria-hidden="true">\u00B7</span>${item(b, 1)}<span class="rs-verdict" aria-hidden="true">${entry.correct ? "\u2713" : "\u2717"}</span></div>`;
  }).join("");
}

// The strip's history for a resumed Daily (inc-065 + inc-067): the
// record's answers laid over the date's deterministic pairs.
function historyFromDailyRecord(answers, pairs) {
  return answers.map((ans, i) => ({ pair: pairs[i], pick: ans.pick, correct: ans.correct }));
}

function renderRoundStrip() {
  const el = document.getElementById("round-strip");
  if (!el) return;
  el.innerHTML = buildRoundStripHTML(roundHistory);
  el.hidden = roundHistory.length === 0;
}
// The current Daily run's per-round outcomes, in order (inc-027).
// In-memory only — never written to any storage; reset on every
// startGame, appended to on each answered Daily round.
let dailyOutcomes = [];
// Per-round outcomes for the progress pips, all modes (inc-036).
// In-memory only, reset on every startGame, like dailyOutcomes.
let roundOutcomes = [];
// The run's answered rounds in full (inc-067): {pair, pick, correct}
// per settled round, feeding the answered-rounds strip. Appended in
// the pick handler alongside roundOutcomes; for a resumed Daily it is
// rebuilt from the persisted record (historyFromDailyRecord).
let roundHistory = [];
// The resolved motion setting: "full" or "reduced" (inc-036). The
// bootstrap resolves it from the stored preference / OS setting; the
// reveal code reads it live so the start-screen toggle takes effect
// on the very next pick.
let motionSetting = "full";
// The resolved theme: "light" or "dark" (inc-037). The pre-paint
// bootstrap in index.html sets data-theme before first paint; this
// variable mirrors it for the toggle, resolved the same way.
let themeSetting = "light";
// The in-flight reveal's animation token, or null (inc-036).
let activeReveal = null;

// Pure: advance a practice tally by one answered round.
function tallyPracticePick(tally, wasCorrect) {
  return { played: tally.played + 1, correct: tally.correct + (wasCorrect ? 1 : 0) };
}

// Pure: a run ends at TOTAL_ROUNDS in Daily and Free Play; Practice
// never ends on its own (only via the End practice control).
function runIsComplete(modeValue, roundValue) {
  return modeValue !== "practice" && roundValue >= TOTAL_ROUNDS;
}

// Pick a Free Play/Practice pair in the selected band from the given
// pool (the whole dataset, or one theme's items). Fallback ladder
// (inc-017, extended inc-019; photo preference + item freshness
// inc-047): (i) random attempts with band + no-repeat — an item is
// never repeated within a run while fresh pairs exist, and a pair
// with BOTH items photographed is served the moment one is sampled
// (otherwise the best-coverage fresh candidate sampled is kept);
// (ii) a pick from the unused in-band pairs, fresh items first,
// always preferring the most-photographed pairs available;
// (iii) relax the NO-REPEAT rule only — needs at least 2 in-band
// pairs to alternate between; (iv) relax the BAND — only when the
// in-band pool is empty or a single used-up pair — serving an
// in-pool pair from any band, unused first; (v) throw if the pool
// has < 2 items. The pool (theme) is NEVER relaxed. The photograph
// preference never relaxes anything either: it only orders the
// candidates the ladder already allows. Always terminates.
function pickFreePlayPair(rng, used, band, lastPairKey, poolItems) {
  const pool = poolItems || INVENTIONS;
  if (pool.length < 2) throw new Error("pickFreePlayPair: fewer than 2 items in the pool");
  const coverCount = (pair) => (imageFor(pair[0]) ? 1 : 0) + (imageFor(pair[1]) ? 1 : 0);
  const usedItems = new Set();
  used.forEach((k) => { const parts = k.split("|"); if (parts[0]) usedItems.add(parts[0]); if (parts[1]) usedItems.add(parts[1]); });
  const itemsFresh = (pair) => !usedItems.has(pair[0].name) && !usedItems.has(pair[1].name);
  const servePair = (pair) => {
    used.add(pairKey(pair[0], pair[1]));
    return rng() < 0.5 ? pair : [pair[1], pair[0]];
  };
  let best = null;
  for (let attempt = 0; attempt < 1000; attempt++) {
    const ca = pool[Math.floor(rng() * pool.length)];
    const cb = pool[Math.floor(rng() * pool.length)];
    if (ca === cb) continue;
    if (difficultyBand(ca, cb) !== band) continue;
    if (used.has(pairKey(ca, cb))) continue;
    const pair = [ca, cb];
    if (!itemsFresh(pair)) continue;
    if (coverCount(pair) === 2) return servePair(pair);
    if (!best || coverCount(pair) > coverCount(best)) best = pair;
  }
  if (best) return servePair(best);
  const serve = (candidates) => {
    const maxCover = Math.max(...candidates.map(coverCount));
    const top = candidates.filter((pair) => coverCount(pair) === maxCover);
    return servePair(top[Math.floor(rng() * top.length)]);
  };
  const allPairs = poolPairs(pool);
  const inBand = allPairs.filter(([a, b]) => difficultyBand(a, b) === band);
  const unusedInBand = inBand.filter(([a, b]) => !used.has(pairKey(a, b)));
  const freshInBand = unusedInBand.filter(itemsFresh);
  if (freshInBand.length) return serve(freshInBand);
  if (unusedInBand.length) return serve(unusedInBand);
  if (inBand.length >= 2) {
    const notLast = inBand.filter(([a, b]) => pairKey(a, b) !== lastPairKey);
    return serve(notLast.length ? notLast : inBand);
  }
  const unusedAny = allPairs.filter(([a, b]) => !used.has(pairKey(a, b)));
  const freshAny = unusedAny.filter(itemsFresh);
  if (freshAny.length) return serve(freshAny);
  if (unusedAny.length) return serve(unusedAny);
  const notLastAny = allPairs.filter(([a, b]) => pairKey(a, b) !== lastPairKey);
  return serve(notLastAny.length ? notLastAny : allPairs);
}

// Deterministic Daily run: same date string always yields the same
// TOTAL_ROUNDS pairs in the same order, in any browser / on any reload.
function generateDailyPairs(dateString) {
  const rng = mulberry32(seedFromDate(dateString));
  const used = new Set();
  const usedItems = new Set(); // stronger pair rule: each item at most once per puzzle
  const pairs = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    pairs.push(pickPairWithRng(rng, used, usedItems));
  }
  return pairs;
}

// --- Frozen daily schedule (puzzles.json + puzzles-v2.json) ---
// puzzles.json is a precomputed, frozen mapping of date -> the 10 pairs for
// that date, generated with the seeded algorithm above at freeze time.
// For dates inside the frozen range the Daily puzzle is served from the
// schedule, so later dataset additions/changes cannot reshuffle an
// already-published date. Dates outside the range fall back to the seeded
// generation. If puzzles.json cannot be loaded (e.g. the game was opened
// via file://, where fetch is blocked), the fallback is also the seeded
// generation — note that since inc-007 the seeded generation applies the
// no-item-repeated rule, so a file:// fallback puzzle for a frozen date
// can differ from the frozen one; over HTTP the frozen schedule is served.
//
// The harder daily (inc-041) lives in a second segment file,
// puzzles-v2.json (2026-12-02..2027-11-26: 6 close pairs per day, all
// items distinct within a day, no item repeating within 7 days),
// generated by scripts/generate_daily_v2.js. The two files are merged
// into one effective schedule with the v2 segment taking precedence;
// puzzles.json itself is never rewritten, so every already-played day
// stays byte-identical. Classic-segment days hold 10 pairs of which a
// run plays the first TOTAL_ROUNDS.
let frozenSchedule = null;
let frozenSchedulePromise = null;

function loadFrozenSchedule() {
  if (frozenSchedule) return Promise.resolve(frozenSchedule);
  if (!frozenSchedulePromise) {
    if (typeof fetch === "undefined") return Promise.resolve(null);
    const loadOne = (url) => fetch(url)
      .then(res => (res.ok ? res.json() : null))
      .catch(() => null);
    frozenSchedulePromise = Promise.all([loadOne("puzzles.json"), loadOne("puzzles-v2.json")])
      .then(([classic, v2]) => {
        if (!classic && !v2) return null;
        frozenSchedule = Object.assign({}, classic || {}, v2 || {});
        return frozenSchedule;
      })
      .catch(() => null);
  }
  return frozenSchedulePromise;
}

// Rebuild playable pairs from frozen entries ([{name, year}, {name, year}]).
// The frozen name/year values are used as stored, not looked up in the
// current dataset, so a frozen puzzle is served exactly as published.
function pairsFromFrozen(entries) {
  return entries.map(([a, b]) => [
    { name: a.name, year: a.year },
    { name: b.name, year: b.year }
  ]);
}

// The pairs the game serves for a Daily date: from the frozen schedule
// when the date is in range and a schedule is provided, else seeded.
function getDailyPairs(dateString, schedule) {
  if (schedule && schedule[dateString]) return pairsFromFrozen(schedule[dateString]);
  return generateDailyPairs(dateString);
}

// --- Guarded game storage (inc-079) ---
// The game paths reach localStorage only through gameStorage(), so a
// browser that refuses storage never throws into the middle of a run.
// Two refusals are handled:
//  - storage unreadable (site data blocked: even reading
//    window.localStorage throws) -> an in-memory store for this page
//    load; play works, nothing persists past the page;
//  - writes refused (a full quota, a read-only store) -> the real store
//    stays in use for reads, so every existing record and streak still
//    shows; a write that fails is kept in a per-page overlay so the run
//    stays consistent for the rest of the visit (a just-finished Daily
//    still locks), and is simply not persisted.
// Keys and record formats are unchanged. One console.warn per page
// load names the reason; there is no player-facing notice here.
// Pure functions keep taking `storage` as a parameter; only their
// callers pass gameStorage().
const STORAGE_PROBE_KEY = "firstdle.storage-probe";
let storageWarned = false;
function warnStorageOnce(reason) {
  if (storageWarned) return;
  storageWarned = true;
  if (typeof console !== "undefined" && console.warn) {
    console.warn(`Firstdle: browser storage unavailable (${reason}); this visit's progress will not be saved.`);
  }
}
function errorReason(e) {
  return e && (e.name || e.message) ? String(e.name || e.message) : "unknown error";
}

// A Storage-shaped in-memory store (getItem/setItem/removeItem/key/length).
function makeMemoryStorage() {
  const data = new Map();
  return {
    get length() { return data.size; },
    key(i) { const keys = [...data.keys()]; return i >= 0 && i < keys.length ? keys[i] : null; },
    getItem(k) { k = String(k); return data.has(k) ? data.get(k) : null; },
    setItem(k, v) { data.set(String(k), String(v)); },
    removeItem(k) { data.delete(String(k)); },
    clear() { data.clear(); }
  };
}

// Wrap a readable real store: reads pass through (a read that throws
// answers null), writes that throw land in the overlay instead.
function guardStorage(real, onWriteError) {
  const overlay = new Map();     // keys whose last write failed -> value
  const removed = new Set();     // keys whose last remove failed
  const realKeys = () => {
    const keys = [];
    try { for (let i = 0; i < real.length; i++) { const k = real.key(i); if (k !== null) keys.push(k); } } catch (_) {}
    return keys;
  };
  const allKeys = () => {
    const keys = realKeys().filter(k => !removed.has(k));
    for (const k of overlay.keys()) if (!keys.includes(k)) keys.push(k);
    return keys;
  };
  return {
    get length() { return allKeys().length; },
    key(i) { const keys = allKeys(); return i >= 0 && i < keys.length ? keys[i] : null; },
    getItem(k) {
      k = String(k);
      if (overlay.has(k)) return overlay.get(k);
      if (removed.has(k)) return null;
      try { return real.getItem(k); } catch (_) { return null; }
    },
    setItem(k, v) {
      k = String(k); v = String(v);
      try { real.setItem(k, v); overlay.delete(k); removed.delete(k); }
      catch (e) { overlay.set(k, v); removed.delete(k); if (onWriteError) onWriteError(e); }
    },
    removeItem(k) {
      k = String(k);
      overlay.delete(k);
      try { real.removeItem(k); removed.delete(k); }
      catch (e) { removed.add(k); if (onWriteError) onWriteError(e); }
    }
  };
}

// Decide which store the game uses. getReal returns the real store (or
// throws, as reading window.localStorage does when site data is blocked).
// Probes once: a read decides real-vs-memory; a write probe only decides
// whether to warn (writes are guarded either way).
function resolveGameStorage(getReal) {
  let real;
  try {
    real = getReal();
    if (!real || typeof real.getItem !== "function") throw new Error("no localStorage");
    real.getItem(STORAGE_PROBE_KEY);
    void real.length;
  } catch (e) {
    warnStorageOnce(errorReason(e));
    return { storage: makeMemoryStorage(), persistent: false };
  }
  let writable = true;
  try { real.setItem(STORAGE_PROBE_KEY, "1"); real.removeItem(STORAGE_PROBE_KEY); }
  catch (e) { writable = false; warnStorageOnce(errorReason(e)); }
  return { storage: guardStorage(real, e => warnStorageOnce(errorReason(e))), persistent: writable };
}

let gameStorageResolved = null;
function gameStorage() {
  if (!gameStorageResolved) gameStorageResolved = resolveGameStorage(() => window.localStorage);
  return gameStorageResolved.storage;
}

// --- Daily persistence: results + day streak in localStorage ---
// Key scheme: `firstdle.daily.YYYY-MM-DD` = score (string). No other keys.
// Replay rule: the FIRST result for a day is kept. Replaying the same day's
// daily is allowed, but its score does not overwrite the saved first score.

// Returns the calendar day before dateString ("YYYY-MM-DD"), as "YYYY-MM-DD".
// Builds a local Date from numeric parts (at noon, to sidestep DST edge cases),
// and lets Date handle month/year rollover and leap years.
// [Claude-sourced draft, inc-003 — see report; used unchanged in logic.]
function previousDateString(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(y, m - 1, d, 12);
  date.setFullYear(y); // guard against the 0-99 => 1900s year mapping
  date.setDate(date.getDate() - 1);
  const yyyy = String(date.getFullYear()).padStart(4, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

// Counts consecutive completed days ending today (or yesterday if today isn't done yet).
// savedDateStrings: Array or Set of "YYYY-MM-DD". Returns 0 if neither today nor yesterday is present.
// [Claude-sourced draft, inc-003 — see report; used unchanged in logic.]
function computeDayStreak(savedDateStrings, todayString) {
  const saved = savedDateStrings instanceof Set ? savedDateStrings : new Set(savedDateStrings);
  let cursor = saved.has(todayString) ? todayString : previousDateString(todayString);
  let streak = 0;
  while (saved.has(cursor)) {
    streak++;
    cursor = previousDateString(cursor);
  }
  return streak;
}

const DAILY_KEY_PREFIX = "firstdle.daily.";

function dailyStorageKey(dateString) {
  return DAILY_KEY_PREFIX + dateString;
}

// Save a completed Daily result. First result kept: if a score is already
// saved for this date, nothing is overwritten. Returns true if it saved.
function saveDailyResult(storage, dateString, scoreValue) {
  const key = dailyStorageKey(dateString);
  if (storage.getItem(key) !== null) return false;
  storage.setItem(key, String(scoreValue));
  return true;
}

// All saved daily dates ("YYYY-MM-DD") found in storage.
function getSavedDailyDates(storage) {
  const prefix = DAILY_KEY_PREFIX;
  const dates = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(prefix)) {
      dates.push(key.slice(prefix.length));
    }
  }
  return dates;
}

function loadDayStreak(storage, todayString) {
  return computeDayStreak(getSavedDailyDates(storage), todayString);
}

// The single entry point the game calls on a completed run:
// Daily results are saved; Free Play results are never saved.
function recordGameResult(storage, gameMode, dateString, scoreValue) {
  if (gameMode !== "daily") return false;
  return saveDailyResult(storage, dateString, scoreValue);
}

// Complete a Daily run for an explicit date and return the resulting day
// streak. This is the exact code path the game uses on Daily completion
// (the caller supplies the date — normally today's), extracted so tests
// can drive the streak update with injected dates instead of the real
// clock. Behaviour for the real clock is unchanged: recordGameResult
// saves under the given date and loadDayStreak counts consecutive days
// ending that date (or the day before it).
function completeDailyRun(storage, dateString, scoreValue) {
  recordGameResult(storage, "daily", dateString, scoreValue);
  return loadDayStreak(storage, dateString);
}

// Daily lockout (inc-044): a date with a saved completion is locked
// — no replays until the next day's puzzle.
function isDailyLocked(storage, dateString) {
  return getSavedDailyDates(storage).includes(dateString);
}

// --- Daily in-progress runs (inc-065): a started Daily survives a
// reload. The record lives under its own prefix (NOT firstdle.daily.,
// which getSavedDailyDates scans for completions) as one JSON value:
// the per-round answers (the card picked + whether it was right), the
// counters derived from them, and the elapsed time accumulated while
// the page was open. A round is answered at tap time, so the record is
// written inside the pick handler; reloading mid-reveal therefore
// resumes at the NEXT round with that round settled. On completion
// the record is cleared and the normal completed record stands alone.
const DAILY_PROGRESS_PREFIX = "firstdle.daily-run.";

function dailyProgressKey(dateString) {
  return DAILY_PROGRESS_PREFIX + dateString;
}

// The counters a run's answers imply: score is the correct count,
// streak the trailing run of correct answers, bestStreak the longest
// run anywhere. Pure, so the loader can cross-check a stored record
// against its own answers and refuse an inconsistent one.
function deriveRunCounters(answers) {
  let score = 0, streak = 0, bestStreak = 0, run = 0;
  for (const a of answers) {
    if (a && a.correct) { score++; run++; if (run > bestStreak) bestStreak = run; }
    else run = 0;
  }
  streak = run;
  return { score, streak, bestStreak };
}

function buildDailyProgressRecord(answers, elapsedMs) {
  const list = Array.isArray(answers) ? answers.map(a => ({ pick: a.pick, correct: !!a.correct })) : [];
  const counters = deriveRunCounters(list);
  return { answers: list, score: counters.score, streak: counters.streak, bestStreak: counters.bestStreak, elapsedMs: Math.max(0, Math.floor(elapsedMs) || 0) };
}

function saveDailyProgress(storage, dateString, answers, elapsedMs) {
  const record = buildDailyProgressRecord(answers, elapsedMs);
  storage.setItem(dailyProgressKey(dateString), JSON.stringify(record));
  return record;
}

// Load and validate today's in-progress record: exact shape, picks in
// range, and counters consistent with the answers. Anything else is
// not a record the game wrote — null, and the caller starts fresh.
function loadDailyProgress(storage, dateString) {
  let raw = null;
  try { raw = storage.getItem(dailyProgressKey(dateString)); } catch (_) { return null; }
  if (raw === null) return null;
  let rec = null;
  try { rec = JSON.parse(raw); } catch (_) { return null; }
  if (!rec || typeof rec !== "object" || !Array.isArray(rec.answers)) return null;
  if (rec.answers.length > TOTAL_ROUNDS) return null;
  for (const a of rec.answers) {
    if (!a || (a.pick !== 0 && a.pick !== 1) || typeof a.correct !== "boolean") return null;
  }
  const counters = deriveRunCounters(rec.answers);
  if (rec.score !== counters.score || rec.streak !== counters.streak || rec.bestStreak !== counters.bestStreak) return null;
  if (typeof rec.elapsedMs !== "number" || !Number.isFinite(rec.elapsedMs) || rec.elapsedMs < 0) return null;
  return rec;
}

function clearDailyProgress(storage, dateString) {
  storage.removeItem(dailyProgressKey(dateString));
}

// A previous day's unfinished run is not resumable: remove every
// progress record whose date is not today. Returns how many went.
function clearStaleDailyProgress(storage, todayString) {
  const keep = dailyProgressKey(todayString);
  const doomed = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(DAILY_PROGRESS_PREFIX) && key !== keep) doomed.push(key);
  }
  doomed.forEach(k => storage.removeItem(k));
  return doomed.length;
}

// The run state a stored record restores: play resumes at the first
// unanswered round with the recorded counters and outcome history.
function resumeStateFromProgress(record) {
  const outcomes = record.answers.map(a => a.correct);
  return { round: record.answers.length + 1, score: record.score, streak: record.streak, bestStreak: record.bestStreak, outcomes };
}

// --- Daily stats (computed from saved results; nothing new is stored) ---
// [Adapted from a Claude draft, inc-011 — see report for what changed.]

// Longest consecutive-day run anywhere in the saved dates: for each run,
// only its last day is checked, reusing computeDayStreak rather than
// duplicating the streak rule.
function computeBestStreak(savedDateStrings) {
  const dates = Array.from(savedDateStrings);
  const hasNextDay = new Set(dates.map(previousDateString));
  let best = 0;
  for (const date of dates) {
    if (hasNextDay.has(date)) continue; // not the end of a run
    const streak = computeDayStreak(dates, date);
    if (streak > best) best = streak;
  }
  return best;
}

// All stats derive from the existing saved Daily results via the existing
// helpers. Streaks use every saved date (exactly as loadDayStreak does, so
// the panel can never disagree with the game's own streak); the score
// distribution counts only valid scores (integers 0-10 — the only values
// the game ever writes).
function computeDailyStats(storage, todayString) {
  const dates = getSavedDailyDates(storage);
  // 11 buckets (index = score): records from the 10-round era
  // (inc-041 and earlier) score up to 10 and stay countable; a
  // 6-round day scores 0..TOTAL_ROUNDS into the same buckets.
  const distribution = new Array(11).fill(0);
  for (const date of dates) {
    const value = Number(storage.getItem(dailyStorageKey(date)));
    if (Number.isInteger(value) && value >= 0 && value <= 10) distribution[value]++;
  }
  return {
    gamesPlayed: dates.length,
    currentStreak: computeDayStreak(dates, todayString),
    bestStreak: computeBestStreak(dates),
    distribution
  };
}

// Fill the start screen's stats panel from computeDailyStats.
function renderStats() {
  if (!document.getElementById("stats-panel")) return;
  const stats = computeDailyStats(gameStorage(), getTodayDateString());
  const isEmpty = stats.gamesPlayed === 0;
  document.getElementById("stats-empty").hidden = !isEmpty;
  document.getElementById("stats-body").hidden = isEmpty;
  if (isEmpty) return;
  document.getElementById("stat-played").textContent = stats.gamesPlayed;
  document.getElementById("stat-current").textContent = stats.currentStreak;
  document.getElementById("stat-best").textContent = stats.bestStreak;
  const maxCount = Math.max(...stats.distribution);
  const dist = document.getElementById("stats-dist");
  dist.replaceChildren();
  for (let score = 10; score >= 0; score--) {
    const count = stats.distribution[score];
    if (count === 0) continue; // only scores that occurred, highest first
    const row = document.createElement("div");
    row.className = "stats-row";
    row.setAttribute("role", "listitem");
    // Screen readers get a full-sentence label; the visible score, bar and
    // count are hidden from them so the row reads once, intelligibly.
    const srLabel = document.createElement("span");
    srLabel.className = "sr-only";
    srLabel.textContent = `${score} out of ${score > TOTAL_ROUNDS ? "10 (from the 10-round days)" : TOTAL_ROUNDS}: ${count} ${count === 1 ? "game" : "games"}`;
    const label = document.createElement("span");
    label.textContent = score;
    label.setAttribute("aria-hidden", "true");
    const bar = document.createElement("span");
    bar.className = "stats-bar";
    bar.style.width = (count / maxCount) * 100 + "%";
    bar.setAttribute("aria-hidden", "true");
    const value = document.createElement("span");
    value.textContent = count;
    value.setAttribute("aria-hidden", "true");
    row.append(srLabel, label, bar, value);
    dist.append(row);
  }
}

// --- Share-result text (Daily only) ---
// The First daily's share artifact (inc-076), in the Wordle shape:
//   🏛️ Firstdle No. N · X/6
//   🟩🟩⬛🟩🟩🟩
//   firstdle.io
// Spoiler-free by construction: the text contains only the game name, the
// puzzle number, the score and the per-round marks — never any invention
// names or years from the day's pairs. Green for a right round, black
// for a wrong one (owner decision, Dec 14, 2026: plain green/black
// only, no close-call colour whatever the pair's gap).
//
// Puzzle numbering mirrors the Timeline daily's (days since its start
// date, #1 = first day). The First daily's epoch is the frozen
// schedule's first date, 2026-11-21.
const FIRST_DAILY_START = "2026-11-21";

function firstDailyPuzzleNumber(dateString) {
  if (typeof dateString !== "string" || dateString < FIRST_DAILY_START) return null;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.floor((parse(dateString) - parse(FIRST_DAILY_START)) / 86400000) + 1;
}
// Records one round's outcome for the Daily share text (inc-027).
// Pure: returns a new array, never mutates its input. The raw value is
// stored as given; buildOutcomeRow validates that entries are
// booleans before any mark is published.
function recordOutcome(outcomes, wasCorrect) {
  const prev = Array.isArray(outcomes) ? outcomes : [];
  return [...prev, wasCorrect];
}

// The spoiler-free per-round mark row for the share text (inc-027):
// one mark per round, in order, and nothing else — no names, years or
// pair content can enter it. Honest degradation: the row exists only
// for a complete, self-consistent record — outcomes must be an array
// of exactly totalRounds booleans whose correct count equals the
// run's score. Anything absent, short, or inconsistent yields ""
// (no row); marks are never fabricated or padded.
// The wrong-round mark defaults to the Timeline share's red square;
// the First daily passes its black square (inc-076).
function buildOutcomeRow(outcomes, scoreValue, totalRounds, wrongMark) {
  if (!Array.isArray(outcomes) || outcomes.length !== totalRounds) return "";
  if (!outcomes.every((o) => typeof o === "boolean")) return "";
  if (outcomes.filter((o) => o).length !== scoreValue) return "";
  return outcomes.map((o) => (o ? "🟩" : (wrongMark || "🟥"))).join("");
}

function buildShareText(dateString, scoreValue, totalRounds, outcomes) {
  const n = firstDailyPuzzleNumber(dateString);
  const head = n === null
    ? `🏛️ Firstdle · ${scoreValue}/${totalRounds}`
    : `🏛️ Firstdle No. ${n} · ${scoreValue}/${totalRounds}`;
  const row = buildOutcomeRow(outcomes, scoreValue, totalRounds, "⬛");
  return head + (row ? `\n${row}` : "") + `\nfirstdle.io`;
}

// The share's plain-text alternative for screen readers (inc-076):
// "Firstdle No. 24: 5/6 — missed round 3". Same honesty rule as the
// mark row — the missed-round detail appears only for a complete,
// self-consistent outcomes record; otherwise the label is the number
// and score alone.
function buildShareLabel(dateString, scoreValue, totalRounds, outcomes) {
  const n = firstDailyPuzzleNumber(dateString);
  const head = n === null
    ? `Firstdle: ${scoreValue}/${totalRounds}`
    : `Firstdle No. ${n}: ${scoreValue}/${totalRounds}`;
  if (!buildOutcomeRow(outcomes, scoreValue, totalRounds, "⬛")) return head;
  const missed = outcomes.map((o, i) => (o ? null : i + 1)).filter((r) => r !== null);
  if (missed.length === 0) return `${head} — every round right`;
  if (missed.length === totalRounds) return `${head} — missed every round`;
  const list = missed.length === 1
    ? `round ${missed[0]}`
    : `rounds ${missed.slice(0, -1).join(", ")} and ${missed[missed.length - 1]}`;
  return `${head} — missed ${list}`;
}

// Shares or copies the text, in the same injectable style as copyText
// (inc-027). Tries the Web Share API first when a share function is
// provided: success -> "shared"; a user cancellation (AbortError) ->
// "cancelled" and does NOT fall through to copying; any other share
// failure falls back to the clipboard. Clipboard success -> "copied";
// everything else -> "failed" (the caller shows the textarea).
async function shareText(text, shareFn, clipboard) {
  if (typeof shareFn === "function") {
    try {
      await shareFn({ text });
      return "shared";
    } catch (err) {
      if (err && err.name === "AbortError") return "cancelled";
      // Any other share failure: fall through to the clipboard.
    }
  }
  return (await copyText(text, clipboard)) ? "copied" : "failed";
}

// Copy via navigator.clipboard where available. Takes the clipboard object
// (or undefined) so the fallback path is testable. Returns true on success,
// false when clipboard is unavailable or the write fails.
async function copyText(text, clipboard) {
  if (!clipboard || typeof clipboard.writeText !== "function") return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
}

let endDayStreak = 0;

function updateHud() {
  document.getElementById("mode-label").textContent = mode === "daily" ? `Daily: ${dailyDate}` : mode === "practice" ? "Practice" : "Free Play";
  if (mode === "practice") {
    // No fixed total, no "Score": the round number alone, and the
    // session tally as a running count (inc-018).
    document.getElementById("round").textContent = `Round ${round}`;
    document.getElementById("score").textContent = `Correct: ${practiceTally.correct} of ${practiceTally.played}`;
  } else {
    document.getElementById("round").textContent = `Round ${Math.min(round, TOTAL_ROUNDS)} / ${TOTAL_ROUNDS}`;
    document.getElementById("score").textContent = `Score: ${score}`;
  }
  document.getElementById("streak").hidden = mode === "practice";
  document.getElementById("best-streak").hidden = mode === "practice";
  document.getElementById("streak").textContent = `Streak: ${streak}`;
  document.getElementById("best-streak").textContent = `Best: ${bestStreak}`;
}

// Footer photo credits for the pair on screen (inc-038), built with
// DOM text nodes — the credit strings come from Commons metadata via
// the sidecar and are never injected as markup.
function renderPhotoCredits(pair) {
  const el = document.getElementById("photo-credits");
  if (!el) return;
  const lines = buildPhotoCredits(pair);
  el.replaceChildren();
  lines.forEach((line, i) => {
    if (i > 0) el.append(document.createElement("br"));
    el.append(document.createTextNode(`Photo (${line.name}): ${line.credit} · ${line.licence} · `));
    const a = document.createElement("a");
    a.href = line.source;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "Wikimedia Commons";
    el.append(a);
  });
  el.hidden = lines.length === 0;
}

function renderPips() {
  const el = document.getElementById("pips");
  if (!el) return null;
  el.innerHTML = roundOutcomes.map(ok => `<span class="pip ${ok ? "correct" : "incorrect"}"></span>`).join("");
  return el.lastElementChild;
}

function showRound() {
  // Defensive: a reveal animation never survives into the next round.
  if (activeReveal) finalizeReveal(false);
  answered = false;
  currentPair = runPairs ? runPairs[round - 1] : pickFreePlayPair(Math.random, usedPairKeys, difficulty, currentPair ? pairKey(currentPair[0], currentPair[1]) : null, themeItems(theme));
  const [a, b] = currentPair;
  const btnA = document.getElementById("choice-a");
  const btnB = document.getElementById("choice-b");
  // Flip-card faces are rebuilt each round (inc-036): the front shows
  // the name, the back (aria-hidden, with the button's aria-label
  // carrying the name) shows the year over the name.
  btnA.innerHTML = buildCardHTML(a, 1);
  btnB.innerHTML = buildCardHTML(b, 2);
  const choicesGroup = document.querySelector(".choices");
  if (choicesGroup) choicesGroup.setAttribute("aria-label", "Which came first?");
  btnA.setAttribute("aria-label", a.name);
  btnB.setAttribute("aria-label", b.name);
  btnA.disabled = false;
  btnB.disabled = false;
  btnA.className = "choice";
  btnB.className = "choice";
  const timelineEl = document.getElementById("timeline");
  if (timelineEl) timelineEl.hidden = true;
  const gapEl = document.getElementById("timeline-gap");
  if (gapEl) { gapEl.textContent = ""; gapEl.className = "timeline-gap"; }
  // Exhibit photographs (inc-038; specimen mounting inc-039 fix1):
  // a front photo that fails to load falls back to the specification
  // window, a failed cyanotype falls back to the navy window (the
  // year overlays it either way), and the footer credits follow the
  // pair on screen. The current round's images are not lazy-loaded;
  // decode() warms them without blocking the round.
  [btnA, btnB].forEach((btn, i) => {
    const item = i === 0 ? a : b;
    const img = btn.querySelector("img.plate-img");
    if (img) {
      img.addEventListener("error", () => {
        const win = btn.querySelector(".photo-window");
        const media = btn.querySelector(".window-media");
        if (!win || !media) return;
        win.classList.remove("has-photo");
        win.classList.add("is-spec");
        media.innerHTML = plateInnerHTML(item, i + 1, true).html;
      });
      if (typeof img.decode === "function") img.decode().catch(() => {});
    }
    const cyImg = btn.querySelector(".back-window img.plate-img");
    if (cyImg) {
      cyImg.addEventListener("error", () => {
        const media = btn.querySelector(".back-window .window-media");
        if (media) media.innerHTML = `<span class="spec-window"></span>`;
      });
      if (typeof cyImg.decode === "function") cyImg.decode().catch(() => {});
    }
  });
  renderPhotoCredits({ a, b });
  document.getElementById("reveal").hidden = true;
  updateHud();
  // New round: the control that had focus (Next, or a mode button) is now
  // hidden, so put focus on the first choice — the next action.
  document.getElementById("choice-a").focus();
}

// --- Reveal animation machinery (inc-036, browser-side) ---
// [Adapted from a Claude draft — see the inc-036 report for what was
// adopted, adapted and not adopted.]
function storedMotionPref() {
  try { return window.localStorage.getItem(MOTION_KEY); } catch (_) { return null; }
}
function storedThemePref() {
  try { return window.localStorage.getItem(THEME_KEY); } catch (_) { return null; }
}
function osPrefersDark() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function refreshTheme() {
  themeSetting = resolveTheme(storedThemePref(), osPrefersDark());
  document.documentElement.setAttribute("data-theme", themeSetting);
  return themeSetting;
}
function osPrefersReduced() {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function refreshMotion() {
  motionSetting = resolveMotion(storedMotionPref(), osPrefersReduced());
  // Grand Gallery (inc-064): the stylesheet gates its own motion on
  // this attribute (the --m multiplier), so Motion: Off stills the CSS
  // label settle, glint and spotlight fades as well as the WAAPI work.
  document.documentElement.setAttribute("data-motion", motionSetting);
  return motionSetting;
}
// Land the reveal in its finished state: cancel every animation (the
// finished state was committed synchronously, so cancelling exposes
// it), apply the verdict classes if the cue has not fired yet, and
// Post-answer scroll (inc-074, retargeted inc-074-fix1): focusing
// Next used to make the browser cut instantly to the bottom of the
// page. Under full motion the button is now focused without
// scrolling, and the window glides over about two seconds to the
// round's own card in the answered-rounds strip, settled low in the
// viewport; reduced motion keeps the plain focus and its instant
// jump.
let glideRaf = 0;
function cancelGlide() {
  if (glideRaf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(glideRaf);
  glideRaf = 0;
}
function glideScrollToEl(el, bottomMargin) {
  if (!el || typeof window === "undefined" || typeof window.scrollTo !== "function" ||
      typeof requestAnimationFrame !== "function" || typeof el.getBoundingClientRect !== "function") return;
  const rect = el.getBoundingClientRect();
  const viewH = window.innerHeight || 0;
  if (!viewH) return;
  const margin = 24;
  const y = typeof window.scrollY === "number" ? window.scrollY : 0;
  let target = y;
  if (rect.bottom > viewH - bottomMargin) target = y + (rect.bottom - (viewH - bottomMargin));
  else if (rect.top < margin) target = y + (rect.top - margin);
  if (target < 0) target = 0;
  const dist = target - y;
  if (Math.abs(dist) < 2) return;
  cancelGlide();
  if (!glideScrollToEl.armed) { // a hand on the wheel or the glass takes over at once
    glideScrollToEl.armed = true;
    window.addEventListener("wheel", cancelGlide, { passive: true });
    window.addEventListener("touchmove", cancelGlide, { passive: true });
  }
  // Travel time (inc-074 amendment; tuned inc-074-fix2): 1750ms on a
  // quadratic ease. The original 1050ms cubic measured correctly on
  // paper but read as a drop: its flat ends pushed ~60% of the
  // distance into the middle ~300ms, so the eye saw pause, rush,
  // settle. The quadratic over two seconds keeps the page visibly
  // moving throughout the travel.
  const dur = 1750, t0 = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  const stepFn = function (t) {
    const k = Math.min(1, ((typeof t === "number" ? t : Date.now()) - t0) / dur);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // easeInOutQuad
    window.scrollTo(0, Math.round(y + dist * e));
    glideRaf = k < 1 ? requestAnimationFrame(stepFn) : 0;
  };
  glideRaf = requestAnimationFrame(stepFn);
}
function focusNext() {
  const btn = document.getElementById("next-btn");
  if (motionSetting !== "full") { btn.focus(); return; }
  try { btn.focus({ preventScroll: true }); } catch (_) { btn.focus(); }
  // The glide's destination (inc-074-fix1): the round's own card in
  // the answered-rounds strip, settled low in the viewport — the
  // result panel and Next sit just above it in the same position.
  const strip = document.getElementById("round-strip");
  const card = strip && strip.children && strip.children.length ? strip.children[strip.children.length - 1] : null;
  if (card) glideScrollToEl(card, 48); else glideScrollToEl(btn, 24);
}
// focus Next. Idempotent; runs on natural completion and on skip.
function finalizeReveal(deferFocus) {
  const r = activeReveal;
  if (!r) return;
  activeReveal = null;
  if (r.disarm) r.disarm();
  r.anims.forEach(a => { try { a.cancel(); } catch (_) {} });
  r.applyVerdict();
  if (deferFocus) {
    // A Space keyup after a keyboard skip would activate the newly
    // focused button; focus on keyup instead (Claude's catch).
    document.addEventListener("keyup", () => focusNext(), { once: true });
  } else {
    focusNext();
  }
}
// After a pointer skip, the click that follows the pointerdown could
// land on the freshly focused Next and advance a round the player did
// not choose; swallow exactly that one click.
function swallowNextClick() {
  const kill = (e) => { e.stopPropagation(); e.preventDefault(); };
  document.addEventListener("click", kill, { capture: true, once: true });
  setTimeout(() => document.removeEventListener("click", kill, true), 600);
}
// Any tap or keypress during the reveal skips to the finished state.
// Armed on pointerdown/keydown in the capture phase — never on click:
// handlePick itself runs inside a click dispatch, and a click listener
// armed during it would fire for that same event and self-skip.
function armRevealSkip() {
  const onPointer = (e) => {
    if (e.isPrimary === false) return;
    swallowNextClick();
    finalizeReveal(false);
  };
  const onKey = (e) => {
    if (e.repeat) return; // a held key from the pick is not a skip
    if (e.key === "Enter" || e.key === " ") e.preventDefault();
    finalizeReveal(e.key === "Enter" || e.key === " ");
  };
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("keydown", onKey, true);
  return () => {
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("keydown", onKey, true);
  };
}
// Create the full-motion reveal animations for a committed end state.
// Every effect uses fill: "backwards" (or none) — never "forwards",
// never commitStyles — so cancelling lands on the committed classes.
// Only transform and opacity are animated, anywhere.
function animateReveal(ctx) {
  const T = REVEAL_T;
  const chosenMid = T.press + T.flip / 2;
  const otherAt = T.press + T.flipLag;
  const otherMid = otherAt + T.flip / 2;
  const faceUpAt = otherAt + T.flip;
  const anims = [];
  const add = (el, frames, opts) => {
    if (!el || typeof el.animate !== "function") return null;
    const a = el.animate(frames, opts);
    anims.push(a);
    return a;
  };
  const back = { fill: "backwards" };
  // No re-ordering (inc-048): the cards stay where they were dealt
  // for the whole round — there is deliberately no slide, fade-swap
  // or order change here. The wrong-pick nudge below uses
  // composite: "add" so it can sit on top of the flip.
  // Press-in and flip as one effect (identical transform function
  // lists across keyframes, so interpolation never falls back to a
  // matrix and spins the card the wrong way).
  const p = T.press / (T.press + T.flip);
  add(ctx.pickedInner, [
    { transform: "rotateY(0deg) scale(1)", easing: "ease-out" },
    { transform: "rotateY(0deg) scale(.97)", easing: "ease-in-out", offset: p },
    { transform: "rotateY(180deg) scale(1)" },
  ], { duration: T.press + T.flip });
  add(ctx.otherInner, [{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }],
    { ...back, duration: T.flip, delay: otherAt, easing: "ease-in-out" });
  // The verdict cue: an empty effect on the same timeline, so the
  // classes land exactly at the chosen card's flip midpoint even if
  // the main thread janks (a setTimeout could drift).
  const cue = add(ctx.pickedBtn, [], { duration: chosenMid });
  if (cue && cue.finished) cue.finished.then(ctx.applyVerdict, () => {});
  // Odometer rolls (inc-053): each column rolls its own counting
  // sequence from its step count in whole ems to rest, starting as
  // its card turns edge-on. Every column starts together; the
  // durations grow with the column index, so the digits lock in
  // left to right and a locked digit never moves again. The easing
  // decelerates hard into the lock.
  [[ctx.pickedInner, chosenMid], [ctx.otherInner, otherMid]].forEach(([inner, at]) => {
    if (!inner) return;
    inner.querySelectorAll(".digit-strip").forEach((strip, i) => {
      add(strip, [{ transform: `translateY(${strip.dataset.steps}em)` }, { transform: "translateY(0em)" }],
        { ...back, duration: T.rollBase + i * T.rollStep, delay: at, easing: "cubic-bezier(.25,.8,.25,1)" });
    });
  });
  // Wrong pick: one small nudge (±4px), not a shake.
  if (ctx.wrong) {
    add(ctx.pickedBtn, [
      { transform: "translateX(0px)" },
      { transform: "translateX(-4px)", offset: 0.4 },
      { transform: "translateX(4px)", offset: 0.7 },
      { transform: "translateX(0px)" },
    ], { duration: T.nudge, delay: T.press + T.flip, easing: "ease-in-out", composite: "add" });
  }
  // The result cluster arrives whole (inc-053): the timeline and
  // the panel were populated and laid out at their final size at
  // the pick, so nothing grows and nothing is blank — the cluster
  // fades in complete as the cards land, and the timeline line
  // draws inside the same beat. (The staggered per-line fades this
  // replaces left the panel visibly empty for its first instants.)
  add(ctx.timelineEl, [{ opacity: 0 }, { opacity: 1 }],
    { ...back, duration: T.line, delay: faceUpAt, easing: "ease-out" });
  add(ctx.panelEl, [{ opacity: 0 }, { opacity: 1 }],
    { ...back, duration: T.line, delay: faceUpAt, easing: "ease-out" });
  add(ctx.timelineLine, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
    { ...back, duration: T.line, delay: faceUpAt, easing: "ease-out" });
  // The newest progress pip stamps in.
  add(ctx.newPip, [{ transform: "scale(1.25)" }, { transform: "scale(1)" }],
    { duration: 180, easing: "ease-out" });
  return anims;
}

function handlePick(pickedIndex) {
  if (answered) return;
  answered = true;
  const [a, b] = currentPair;
  const earlierItem = a.year < b.year ? a : b;
  // The answer item is the earlier year. Only correctness and the
  // verdict tag follow the answer; the cards themselves never
  // change places (inc-048).
  const correctItem = earlierItem;
  const pickedItem = currentPair[pickedIndex];
  const isCorrect = pickedItem === correctItem;

  if (isCorrect) {
    score++;
    streak++;
    if (streak > bestStreak) bestStreak = streak;
  } else {
    streak = 0;
  }
  // A practice round counts as played once it is answered (inc-018).
  if (mode === "practice") practiceTally = tallyPracticePick(practiceTally, isCorrect);
  // A Daily round's outcome is recorded for the share text (inc-027).
  if (mode === "daily") {
    dailyOutcomes = recordOutcome(dailyOutcomes, isCorrect);
    // The round is answered NOW, at tap time (inc-065): persist the
    // in-progress record before any presentation, so a reload from
    // this moment on — mid-reveal included — resumes at the next
    // round with this one settled and locked.
    dailyAnswers = [...dailyAnswers, { pick: pickedIndex, correct: isCorrect }];
    persistDailyProgress();
  }

  const btnA = document.getElementById("choice-a");
  const btnB = document.getElementById("choice-b");
  btnA.disabled = true;
  btnB.disabled = true;
  const correctBtn = correctItem === a ? btnA : btnB;
  const pickedBtn = pickedIndex === 0 ? btnA : btnB;
  // The verdict signals (inc-039 fix2 — the GRANTED/REJECTED stamp is
  // deleted outright): the picked card's border class, the ✓/✗ mark
  // before its year, and the earlier card's ★ EARLIEST tag (in-flow
  // in its accession margin). All are part of the committed end
  // state and land synchronously at the pick; applyVerdict stays as
  // the idempotent closure the cue/skip/finalize paths re-assert.
  // Only the picked card is ever marked — the unpicked card's border
  // stays ink.
  const applyVerdict = () => {
    pickedBtn.classList.add(isCorrect ? "correct" : "incorrect");
  };
  applyVerdict();
  pickedBtn.querySelectorAll(".verdict-mark").forEach(mark => {
    mark.textContent = isCorrect ? "✓" : "✗";
    mark.classList.add(isCorrect ? "mark-ok" : "mark-no");
  });
  correctBtn.querySelectorAll(".earliest-tag").forEach(tag => { tag.hidden = false; });

  const facts = buildRevealFacts(currentPair);
  document.getElementById("reveal-result").textContent = isCorrect ? "Correct!" : "Not quite!";
  document.getElementById("reveal-years").textContent = facts.yearsText;
  document.getElementById("reveal-gap").textContent = facts.gapText;
  // Winner's facts: note/source elements hide entirely when empty.
  const noteEl = document.getElementById("reveal-note");
  const sourceEl = document.getElementById("reveal-source");
  noteEl.textContent = facts.noteText;
  noteEl.hidden = !facts.noteText;
  sourceEl.textContent = facts.sourceText;
  sourceEl.hidden = !facts.sourceText;
  document.getElementById("reveal-facts").hidden = !facts.noteText && !facts.sourceText;
  document.getElementById("next-btn").textContent = mode !== "practice" && round >= TOTAL_ROUNDS ? "See results" : "Next";
  // Timeline + graded gap label (inc-036).
  const gapLabel = buildGapLabel(Math.abs(a.year - b.year), isCorrect);
  const gapEl = document.getElementById("timeline-gap");
  gapEl.textContent = gapLabel.text;
  gapEl.classList.toggle("close", gapLabel.close);
  document.getElementById("timeline-year-start").textContent = earlierItem.year;
  document.getElementById("timeline-year-end").textContent = earlierItem === a ? b.year : a.year;
  document.getElementById("timeline").hidden = false;
  // Progress pips (inc-036).
  roundOutcomes = [...roundOutcomes, isCorrect];
  roundHistory = [...roundHistory, { pair: currentPair, pick: pickedIndex, correct: isCorrect }];
  renderRoundStrip();
  const newPip = renderPips();
  document.getElementById("reveal").hidden = false;
  updateHud();
  // Announce the outcome (focus moves to Next at finalize in the full
  // path, immediately in the reduced path — see below). Practice
  // announcements carry the tally instead of a score/total tail.
  announce(mode === "practice"
    ? buildOutcomeAnnouncement(currentPair, pickedIndex, score, round, `Correct ${practiceTally.correct} of ${practiceTally.played}. Round ${round}.`)
    : buildOutcomeAnnouncement(currentPair, pickedIndex, score, round, undefined));

  // --- Reveal presentation (inc-036; re-sort removed inc-048) ---
  const waapi = typeof btnA.animate === "function";
  if (motionSetting !== "full" || !waapi) {
    // Reduced motion (or no WAAPI): the finished state, instantly —
    // verdict applied now, no flips/slides/rolls; at most a short
    // opacity crossfade on the reveal panel.
    applyVerdict();
    if (waapi) {
      const fade = document.getElementById("reveal").animate([{ opacity: 0 }, { opacity: 1 }], { duration: REVEAL_T.fade, easing: "linear" });
      if (fade && fade.finished) fade.finished.catch(() => {});
    }
    focusNext();
    return;
  }
  // Full motion: commit the flipped end state synchronously, then
  // play the beats "from the past" (see animateReveal).
  btnA.classList.add("flipped");
  btnB.classList.add("flipped");
  const otherBtn = pickedBtn === btnA ? btnB : btnA;
  const anims = animateReveal({
    pickedBtn,
    pickedInner: pickedBtn.querySelector(".card-inner"),
    otherInner: otherBtn.querySelector(".card-inner"),
    wrong: !isCorrect, applyVerdict, newPip,
    timelineEl: document.getElementById("timeline"),
    panelEl: document.getElementById("reveal"),
    timelineLine: document.querySelector(".timeline-line"),
  });
  const token = { anims, applyVerdict, disarm: armRevealSkip() };
  activeReveal = token;
  Promise.all(anims.map(a => a.finished)).then(() => { if (activeReveal === token) finalizeReveal(false); }, () => {});
}

// End a Practice run (the End practice control): show the session tally
// on the shared end screen with practice-only wording. Writes nothing to
// storage, offers no share; the tally is discarded when the player leaves
// (it is reset by the next Practice start and never persisted).
function endPractice() {
  if (mode !== "practice") return;
  document.getElementById("game").hidden = true;
  resetDailyStats();
  document.getElementById("end-screen").hidden = false;
  document.getElementById("end-title").textContent = "Practice over";
  document.getElementById("final-mode").textContent = "Practice · not saved";
  document.getElementById("final-score").textContent = `Rounds played: ${practiceTally.played}`;
  document.getElementById("final-streak").textContent = `Correct picks: ${practiceTally.correct}`;
  document.getElementById("final-day-streak").textContent = "";
  document.getElementById("streak-flame").hidden = true;
  document.getElementById("share-btn").hidden = true;
  document.getElementById("share-status").textContent = "";
  document.getElementById("share-text").hidden = true;
  const practicePlayAgain = document.getElementById("play-again-btn");
  practicePlayAgain.disabled = false;
  practicePlayAgain.textContent = "Play Again";
  document.getElementById("end-title").focus();
  announce(`Practice over. ${practiceTally.played} rounds played, ${practiceTally.correct} correct picks. Nothing was saved.`);
}

// Consecutive saved days ending exactly on dateStr (inc-036 helper
// for the streak celebration; computeDayStreak's today/yesterday
// anchoring is the display rule, this is the exact-end variant).
function streakEndingOn(storage, dateStr) {
  const saved = new Set(getSavedDailyDates(storage));
  let n = 0;
  let d = dateStr;
  while (saved.has(d)) { n++; d = previousDateString(d); }
  return n;
}

// End-of-set streak celebration (inc-036): the streak line rolls up
// and the flame flickers — only when this run actually increased the
// day streak. Milestones (7/30/100) add one pulse. Reduced motion:
// the flame is simply shown, still. All beats are concurrent and
// finish within 600ms (endSetSchedule), inside the 1500ms cap.
function celebrateStreak(increased, streakNow) {
  const flame = document.getElementById("streak-flame");
  flame.hidden = !(increased && streakNow > 0);
  if (!increased || motionSetting !== "full") return;
  const line = document.getElementById("final-day-streak");
  if (typeof line.animate !== "function") return;
  line.animate([{ transform: "translateY(0.4em)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }],
    { duration: 320, easing: "ease-out" }).finished.catch(() => {});
  flame.animate([
    { transform: "scale(1)", opacity: 1 },
    { transform: "scale(1.18)", opacity: 0.75, offset: 0.25 },
    { transform: "scale(0.94)", opacity: 1, offset: 0.5 },
    { transform: "scale(1.12)", opacity: 0.8, offset: 0.75 },
    { transform: "scale(1)", opacity: 1 },
  ], { duration: 600, easing: "ease-in-out" }).finished.catch(() => {});
  if ([7, 30, 100].includes(streakNow)) {
    const wrap = document.querySelector(".streak-line");
    if (wrap) wrap.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)", offset: 0.5 }, { transform: "scale(1)" }],
      { duration: 600, easing: "ease-in-out" }).finished.catch(() => {});
  }
}

function nextRound() {
  if (runIsComplete(mode, round)) {
    document.getElementById("game").hidden = true;
    document.getElementById("end-screen").hidden = false;
    document.getElementById("end-title").textContent = "Game over";
    if (mode === "daily") {
      // Streak celebration inputs (inc-036), captured before the save:
      // whether today was already recorded (a replay cannot increase
      // the streak) and the streak ending yesterday.
      const hadToday = getSavedDailyDates(gameStorage()).includes(dailyDate);
      const streakBefore = streakEndingOn(gameStorage(), previousDateString(dailyDate));
      endDayStreak = completeDailyRun(gameStorage(), dailyDate, score);
      // The in-progress record converts (inc-065): the completed
      // record written above is now the day's only record.
      clearDailyProgress(gameStorage(), dailyDate);
      dailyProgressActive = false;
      runSegmentStartMs = null;
      renderStats(); // keep the start screen's panel current after a Daily run
      document.getElementById("final-day-streak").textContent = endDayStreak > 0 ? `Day streak: ${endDayStreak}` : "";
      const shareBtn = document.getElementById("share-btn");
      shareBtn.hidden = false;
      shareBtn.setAttribute("aria-label",
        "Share — " + buildShareLabel(dailyDate, score, TOTAL_ROUNDS, dailyOutcomes));
      celebrateStreak(!hadToday && endDayStreak > streakBefore, endDayStreak);
      loadDailyStats(dailyDate, score); // fire-and-forget (inc-057)
    } else {
      endDayStreak = 0;
      document.getElementById("final-day-streak").textContent = "";
      document.getElementById("streak-flame").hidden = true;
      document.getElementById("share-btn").hidden = true;
      resetDailyStats();
    }
    document.getElementById("share-status").textContent = "";
    document.getElementById("share-text").hidden = true;
    // Play Again after a Daily is the locked state (inc-044): the
    // run just completed, so that mode's daily is done for today.
    const playAgainBtn = document.getElementById("play-again-btn");
    if (mode === "daily") { playAgainBtn.disabled = true; playAgainBtn.textContent = "Done for today"; }
    else { playAgainBtn.disabled = false; playAgainBtn.textContent = "Play Again"; }
    document.getElementById("final-mode").textContent = mode === "daily" ? `Daily Puzzle — ${dailyDate}` : "";
    document.getElementById("final-score").textContent = `Final score: ${score} / ${TOTAL_ROUNDS}`;
    document.getElementById("final-streak").textContent = `Best streak: ${bestStreak}`;
    document.getElementById("end-title").focus();
    announce(buildCompletionAnnouncement(mode === "daily", score, endDayStreak));
    return;
  }
  round++;
  persistDailyProgress();
  showRound();
}

function startGame(selectedMode) {
  // Daily lockout guard (inc-044): both entry points (the start
  // screen's Daily button and Play Again) come through here, and a
  // completed daily turns back to the start screen's locked state.
  if (selectedMode === "daily" && isDailyLocked(gameStorage(), getTodayDateString())) {
    showStartScreen(false);
    return;
  }
  mode = selectedMode === "daily" ? "daily" : selectedMode === "practice" ? "practice" : "free";
  round = 1;
  score = 0;
  streak = 0;
  bestStreak = 0;
  practiceTally = { played: 0, correct: 0 };
  dailyOutcomes = [];
  dailyAnswers = [];
  roundHistory = [];
  renderRoundStrip();
  dailyProgressActive = false;
  runElapsedBaseMs = 0;
  runSegmentStartMs = null;
  roundOutcomes = [];
  renderPips();
  usedPairKeys = new Set();
  if (mode === "daily") {
    dailyDate = getTodayDateString();
    runPairs = null; // set once the frozen schedule has loaded (or fallen back)
  } else {
    dailyDate = null;
    runPairs = null;
  }
  document.getElementById("start-screen").hidden = true;
  document.getElementById("game").hidden = false;
  document.getElementById("end-screen").hidden = true;
  document.getElementById("timeline-screen").hidden = true;
  // Difficulty and theme selectors are offered in Free Play and
  // Practice, never in Daily (inc-017/inc-018/inc-019). The End
  // practice control is Practice only.
  document.getElementById("difficulty").hidden = mode === "daily";
  document.getElementById("theme").hidden = mode === "daily";
  document.getElementById("end-practice-btn").hidden = mode !== "practice";
  if (mode === "daily") {
    // Serve today's puzzle from the frozen schedule when in range;
    // getDailyPairs falls back to seeded generation otherwise.
    loadFrozenSchedule().then(schedule => {
      if (mode !== "daily") return; // player switched modes while loading
      runPairs = getDailyPairs(dailyDate, schedule);
      runPairs.forEach(([a, b]) => usedPairKeys.add(pairKey(a, b)));
      // In-progress restore (inc-065): yesterday's unfinished run is
      // cleared, today's resumes where it left off. A record with
      // every round answered (the player reloaded on the last reveal,
      // before "See results") completes through the normal path.
      clearStaleDailyProgress(gameStorage(), dailyDate);
      const progress = loadDailyProgress(gameStorage(), dailyDate);
      dailyProgressActive = true;
      runSegmentStartMs = Date.now();
      if (progress && progress.answers.length > 0) {
        const resume = resumeStateFromProgress(progress);
        dailyAnswers = progress.answers.map(a => ({ pick: a.pick, correct: a.correct }));
        dailyOutcomes = [...resume.outcomes];
        roundOutcomes = [...resume.outcomes];
        roundHistory = historyFromDailyRecord(progress.answers, runPairs);
        renderRoundStrip();
        score = resume.score;
        streak = resume.streak;
        bestStreak = resume.bestStreak;
        runElapsedBaseMs = progress.elapsedMs;
        renderPips();
        if (progress.answers.length >= TOTAL_ROUNDS) {
          round = TOTAL_ROUNDS;
          updateHud();
          nextRound();
          return;
        }
        round = resume.round;
        updateHud();
        showRound();
        return;
      }
      persistDailyProgress(); // the run's opening record (elapsed accrues from here)
      showRound();
    });
    return; // showRound happens once the schedule resolves
  }
  showRound();
}

// Guards against a double-tap re-entering the share flow while a
// share sheet is already open (a second share() would reject with
// InvalidStateError and fall through to copying — inc-027).
let shareInProgress = false;

async function handleShare() {
  if (shareInProgress) return;
  shareInProgress = true;
  try {
    const text = shareTextWithPercentile(buildShareText(dailyDate, score, TOTAL_ROUNDS, dailyOutcomes), dailyPercentile);
    const shareTextEl = document.getElementById("share-text");
    shareTextEl.value = text;
    // navigator.share must be called bound: unbound it throws
    // "Illegal invocation" and the share sheet would never open.
    const shareFn = typeof navigator !== "undefined" && typeof navigator.share === "function"
      ? navigator.share.bind(navigator) : undefined;
    const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    const outcome = await shareText(text, shareFn, clipboard);
    if (outcome === "shared") {
      shareTextEl.hidden = true;
      document.getElementById("share-status").textContent = "Shared!";
      announce("Results shared.");
    } else if (outcome === "cancelled") {
      shareTextEl.hidden = true;
      document.getElementById("share-status").textContent = "Share cancelled";
      announce("Share cancelled.");
    } else if (outcome === "copied") {
      shareTextEl.hidden = true;
      document.getElementById("share-status").textContent = "Copied to clipboard!";
      announce("Results copied to clipboard.");
    } else {
      // Fallback: show the text in a selectable textarea for manual copying.
      shareTextEl.setAttribute("aria-label",
        buildShareLabel(dailyDate, score, TOTAL_ROUNDS, dailyOutcomes));
      shareTextEl.hidden = false;
      shareTextEl.select();
      document.getElementById("share-status").textContent = "Clipboard unavailable — copy the text below:";
      announce("Clipboard unavailable. The share text is shown for manual copying.");
    }
  } finally {
    shareInProgress = false;
  }
}

function showStartScreen(moveFocus) {
  const todayStr = getTodayDateString();
  // Locked state (inc-044): today's daily is done — the Daily
  // button disables with a plain label and the date line says when
  // the next puzzle arrives. Quiet, no nagging; the other modes
  // stay usable.
  const lockedToday = isDailyLocked(gameStorage(), todayStr);
  const dailyBtn = document.getElementById("daily-btn");
  dailyBtn.disabled = lockedToday;
  dailyBtn.textContent = lockedToday ? "Done for today" : "Daily Puzzle";
  document.getElementById("daily-date").textContent = lockedToday
    ? "Done for today — next puzzle tomorrow"
    : `Today's puzzle: ${todayStr}`;
  const dayStreak = loadDayStreak(gameStorage(), todayStr);
  const streakEl = document.getElementById("day-streak");
  streakEl.textContent = dayStreak > 0 ? `Day streak: ${dayStreak}` : "";
  streakEl.hidden = dayStreak <= 0;
  renderStats();
  document.getElementById("start-screen").hidden = false;
  document.getElementById("game").hidden = true;
  document.getElementById("end-screen").hidden = true;
  document.getElementById("timeline-screen").hidden = true;
  const cabScreen = document.getElementById("cabinet-screen");
  if (cabScreen) cabScreen.hidden = true;
  // Returning via Change Mode: put focus on the title so keyboard/screen-
  // reader users land at the top of the screen they chose. Not done on
  // initial page load (no autofocus).
  if (moveFocus) document.getElementById("app-title").focus();
}

// --- Accessibility: live-region announcements (inc-012) ---
// [Adapted from a Claude draft — see report for what changed.]
// Message builders are pure so tests can assert the exact wording. The
// dataset has no BC years, so years are announced as plain numbers.
function buildOutcomeAnnouncement(pair, pickedIndex, scoreNow, roundNumber, tailOverride) {
  const [a, b] = pair;
  const earlier = a.year < b.year ? a : b;
  const later = earlier === a ? b : a;
  const answer = earlier;
  const picked = pair[pickedIndex];
  const gap = Math.abs(a.year - b.year);
  const unit = gap === 1 ? "year" : "years";
  const tail = tailOverride || `Score ${scoreNow}. Round ${roundNumber} of ${TOTAL_ROUNDS}.`;
  // v3.0 announcement form (PLAN-V3): verdict, then the facts in
  // chronological order with the gap; a wrong pick within 10 years is
  // announced as the graded "Close" case, matching the timeline label.
  if (picked === answer)
    return `Correct. ${earlier.name} ${earlier.year}, ${later.name} ${later.year}, ${gap} ${unit} apart. ${tail}`;
  if (gap <= 10)
    return `Incorrect. Close: ${gap} ${unit} apart. ${earlier.name} ${earlier.year}, ${later.name} ${later.year}. ${tail}`;
  return `Incorrect. ${earlier.name} ${earlier.year}, ${later.name} ${later.year}, ${gap} ${unit} apart. ${tail}`;
}

function buildCompletionAnnouncement(isDaily, scoreNow, dayStreak) {
  if (!isDaily) return `Run complete. Final score ${scoreNow} out of ${TOTAL_ROUNDS}.`;
  return `Daily puzzle complete. Final score ${scoreNow} out of ${TOTAL_ROUNDS}. Day streak: ${dayStreak} ${dayStreak === 1 ? "day" : "days"}.`;
}

let announceTimer = null;
// Clear, then write after a short delay so a message is announced even
// when it repeats the previous one. The region (#sr-status) lives outside
// every screen section and is never hidden, per the live-region pattern.
function announce(message) {
  const el = document.getElementById("sr-status");
  if (!el) return;
  if (announceTimer) clearTimeout(announceTimer);
  el.textContent = "";
  announceTimer = setTimeout(() => { el.textContent = message; }, 100);
}

// Pure logic helper exported for Node-based verification (no effect in browser)
function evaluatePick(pair, pickedIndex) {
  const correctItem = pair[0].year < pair[1].year ? pair[0] : pair[1];
  return pair[pickedIndex] === correctItem;
}

// --- Reveal facts (presentation only) ---
// Pair items are not always full dataset objects: frozen Daily pairs are
// plain {name, year}. Look the item up in INVENTIONS by name so the reveal
// always comes from the dataset's source/yearNote fields.
function findDatasetItem(item) {
  return INVENTIONS.find(inv => inv.name === item.name) || null;
}

// Build every reveal string for a pair from the item data — nothing is
// hard-coded per item. The winner uses the same rule as the game logic
// (earlier year wins; dataset years are all distinct).
// [Adapted from a Claude draft, inc-009 — see report for what changed.]
// The reveal's margin placard (inc-078): a pair whose years sit within
// this many years of each other is "close" and gets the short form.
const MARGIN_CLOSE_YEARS = 10;
const MARGIN_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

// The margin line, in the reveal's placard register. Ordinary pairs
// state the winner and the exact margin and nothing more; close pairs
// get the short form ("Four years in it."). A tie — impossible with
// the shipped dataset, whose years are all distinct — is stated
// honestly rather than naming a winner.
function marginLine(correctItem, a, b, gap) {
  if (gap === 0) return `Nothing in it — both from ${a.year}.`;
  if (gap <= MARGIN_CLOSE_YEARS) return `${MARGIN_WORDS[gap]} year${gap === 1 ? "" : "s"} in it.`;
  return `${correctItem.name} came first, by ${gap} years.`;
}

function buildRevealFacts(pair) {
  const [a, b] = pair;
  const correctItem = a.year < b.year ? a : b;
  const full = findDatasetItem(correctItem);
  const yearNote = correctItem.yearNote || (full && full.yearNote) || "";
  const source = correctItem.source || (full && full.source) || "";
  const gap = Math.abs(a.year - b.year);
  return {
    correctItem,
    yearsText: `${a.name}: ${a.year} — ${b.name}: ${b.year}`,
    gapText: marginLine(correctItem, a, b, gap),
    noteText: yearNote ? `${correctItem.name}: ${yearNote}` : "",
    sourceText: source ? `Source: ${source}` : ""
  };
}

// --- v3.0 pair reveal: motion preference, gap label, card faces,
// animation schedule (presentation only; game logic unchanged) ---
// [Orchestration design adapted from a Claude draft — see the inc-036
// report. Core idea: the finished state is committed synchronously at
// pick time (classes, order, panels), and every animation only plays
// "from the past" with fill: "backwards". Cancelling all animations
// therefore lands on exactly the finished state, so a skip is simply
// "cancel everything" and both paths converge.]
const MOTION_KEY = "firstdle-motion";
// Stored preference: "on" (full animation), "off" (reduced), or unset
// (follow the OS prefers-reduced-motion setting).
function resolveMotion(stored, osReduced) {
  if (stored === "on") return "full";
  if (stored === "off") return "reduced";
  return osReduced ? "reduced" : "full";
}
// The timeline's gap label: plain for correct/far picks, the graded
// ochre "Close:" form for a wrong pick within 10 years.
function buildGapLabel(gap, wasCorrect) {
  const close = !wasCorrect && gap <= 10;
  const unit = gap === 1 ? "year" : "years";
  return { text: close ? `Close: ${gap} ${unit} apart` : `${gap} ${unit} apart`, close };
}
// Beat timings (ms) for the reveal. revealSchedule() derives the
// absolute schedule from these constants — the animation code and the
// tests read the same source, so the ≤1100ms budget is checked against
// what actually runs.
const REVEAL_T = { press: 80, flip: 340, flipLag: 120, rollBase: 280, rollStep: 75, line: 200, nudge: 160, fade: 120 };
function revealSchedule() {
  const T = REVEAL_T;
  const chosenMid = T.press + T.flip / 2;   // 250: verdict lands, chosen roll starts
  const otherAt = T.press + T.flipLag;      // 200: other card starts flipping
  const otherMid = otherAt + T.flip / 2;    // 370: other roll starts
  const faceUpAt = otherAt + T.flip;        // 540: both face up — the result cluster arrives
  const rollEnd = T.rollBase + 3 * T.rollStep; // 505: the last (rightmost) column locks
  return [
    { beat: "press-in", start: 0, end: T.press },
    { beat: "flip-chosen", start: 0, end: T.press + T.flip },
    { beat: "flip-other", start: otherAt, end: otherAt + T.flip },
    { beat: "verdict-lands", start: chosenMid, end: chosenMid },
    { beat: "digit-roll-chosen", start: chosenMid, end: chosenMid + rollEnd },
    { beat: "digit-roll-other", start: otherMid, end: otherMid + rollEnd },
    { beat: "panel-arrives", start: faceUpAt, end: faceUpAt + T.line },
    { beat: "timeline-draw", start: faceUpAt, end: faceUpAt + T.line },
  ];
}
// End-of-set celebration beats (daily completion): all concurrent, so
// the set ends when the longest finishes — well inside the 1500ms cap.
function endSetSchedule() {
  return [
    { beat: "streak-roll", start: 0, end: 320 },
    { beat: "flame-flicker", start: 0, end: 600 },
    { beat: "milestone-pulse", start: 0, end: 600 },
  ];
}
function escapeHTML(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
// --- Prior Art identity helpers (inc-037, presentation only) ---
const THEME_KEY = "firstdle-theme";
// Stored theme choice ("light"/"dark") wins; otherwise the OS
// preference rules — the same resolution the pre-paint bootstrap in
// index.html performs before first paint.
function resolveTheme(stored, osDark) {
  if (stored === "light" || stored === "dark") return stored;
  return osDark ? "dark" : "light";
}
// The item's accession number, derived deterministically from the
// item itself: its year plus its serial (dataset position), in the
// design record's form — e.g. "No. 1876-010".
function accessionFor(item) {
  // Catalogue number (corrected inc-049): derived ONLY from a
  // stable hash of the item's name (the FNV-1a of seedFromDate) —
  // never from its year. The previous form printed the year
  // outright, and its second half was the item's dataset index,
  // which ranks items by year because the dataset is year-ordered:
  // both halves leaked the answer before the pick. Same name →
  // same number on every day and in every mode; the two parts are
  // independent slices of the one hash.
  const h = seedFromDate(String(item && item.name ? item.name : ""));
  const part1 = 1000 + (h % 9000);
  const part2 = String((h >>> 13) % 1000).padStart(3, "0");
  return `No. ${part1}-${part2}`;
}
// The typographic plate's initials: the first letters of the item
// name's first two words.
function buildInitials(name) {
  const words = String(name).split(/\s+/).filter(Boolean);
  const initials = words.slice(0, 2).map(w => {
    const m = w.match(/[A-Za-z]/);
    return m ? m[0].toUpperCase() : "";
  }).join("");
  return initials || "?";
}
// --- Exhibit photographs (inc-038): the images.json sidecar ---
// Keyed by item name (the dataset's unique key): name -> {file,
// credit, licence, source}, written by scripts/fetch_images.js from
// Commons API metadata. The sidecar is precached with the shell, so
// showing a photo never makes a play-time network call beyond the
// cached files themselves.
let IMAGE_INDEX = {};
function setImageIndex(index) {
  IMAGE_INDEX = index && typeof index === "object" && !Array.isArray(index) ? index : {};
}
function imageFor(item) {
  const entry = IMAGE_INDEX[item.name];
  return entry && typeof entry.file === "string" ? entry : null;
}
// --- Page-side service-worker update hooks (inc-040; guard
// corrected inc-045) ---
// The worker skipWaits and claims clients, but without page-side
// help the visit that discovers an update is itself served the old
// shell. These helpers close that gap: every visit forces an
// update check, and when a NEW worker takes control of an
// already-controlled page the page reloads, landing the player on
// the new version in the same visit. The first-ever install (no
// previous controller) must NOT reload.
//
// inc-045 correction: the inc-040 guard was a one-shot latch for
// the whole page context — once its single reload was spent (or
// it had armed on a page loaded uncontrolled), no later update in
// that context could ever surface, silently. The guard is now
// keyed to the controller's identity: it reloads exactly once per
// DISTINCT new controller, so two successive updates in one
// long-lived session both self-apply, a duplicate event for the
// same controller is ignored, and no sequence can loop (each
// reload is tied to a controller object the page has not seen).
function makeControllerReloadGuard(controller) {
  return { controller: controller || null };
}
function onControllerChange(guard, reload, newController) {
  const next = newController || null;
  if (guard.controller === null) {
    // First claim of an uncontrolled page (the first-ever install,
    // or a page the network served fresh): arm only, never reload.
    guard.controller = next;
    return false;
  }
  if (next === null || next === guard.controller) return false;
  guard.controller = next;
  reload();
  return true;
}
function refreshRegistration(registration) {
  if (registration && typeof registration.update === "function") {
    try {
      const p = registration.update();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } catch (_) { /* update checks are best-effort */ }
  }
}
function watchRegistrationUpdates(registration, doc, win) {
  refreshRegistration(registration);
  if (doc && typeof doc.addEventListener === "function") {
    doc.addEventListener("visibilitychange", () => {
      if (doc.visibilityState === "visible") refreshRegistration(registration);
    });
  }
  // Discovery beyond load (inc-045): a long-lived foregrounded tab
  // otherwise gets no further checks until the next visit — a
  // deploy during the session is then never even discovered.
  // Refocus and a slow interval close that gap.
  if (win && typeof win.addEventListener === "function") {
    win.addEventListener("focus", () => refreshRegistration(registration));
  }
  if (typeof setInterval === "function") {
    const timer = setInterval(() => refreshRegistration(registration), 30 * 60 * 1000);
    if (timer && typeof timer.unref === "function") timer.unref();
  }
}

async function loadImageIndex(fetchFn) {
  try {
    const res = await fetchFn("images.json");
    if (!res || !res.ok) return {};
    const data = await res.json();
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch (_) { return {}; }
}
// The front window's media: the photograph when the sidecar has one
// for the item — the photo alone fills the window, nothing over it —
// else the specification window: deep blueprint navy, the name large
// in serif and the item's one-line claim (its dataset yearNote) in
// small italic serif. It never signals "missing". forcePlate renders
// the specification window even when a photo exists — the fallback
// an <img> error lands on. The grade is baked into the WebP files
// (scripts/grade_image.py); no CSS filter touches the flipping card.
function plateInnerHTML(item, fig, forcePlate) {
  const entry = forcePlate ? null : imageFor(item);
  if (entry) {
    return { hasPhoto: true, html: `<img class="plate-img" src="${escapeHTML(entry.file)}" alt="" width="480" height="360" decoding="async">` };
  }
  // Front face (inc-049 leak fix): the specification window shows
  // the item's NAME only. It used to also print the item's
  // yearNote as a "claim" — but the notes are about the year (16 of
  // 150 state it outright, most of the rest bracket it), so the
  // front was giving the answer away for every photoless item. The
  // claim now lives on the back face only (see backMediaHTML).
  return { hasPhoto: false, html: `<span class="spec-window"><span class="spec-name">${escapeHTML(item.name)}</span></span>` };
}
// The back window's media: the same full-colour photograph as the
// front (inc-052 — the cyanotype treatment retired with the
// blueprint look; the -cy files remain in the bank, unreferenced),
// or the specification window when there is no photo — the year
// overlays the window either way.
function backMediaHTML(item) {
  const entry = imageFor(item);
  if (entry) {
    return `<img class="plate-img" src="${escapeHTML(entry.file)}" alt="" width="480" height="360" decoding="async">`;
  }
  // Back face (inc-049): the specification window carries the
  // name and the yearNote claim here, where the face is
  // aria-hidden until the reveal — the typographic plate keeps its
  // full text, just on the side that cannot leak it.
  const full = findDatasetItem(item);
  const claim = full && full.yearNote ? full.yearNote : "";
  return `<span class="spec-window"><span class="spec-name">${escapeHTML(item.name)}</span>${claim ? `<span class="spec-claim">${escapeHTML(claim)}</span>` : ""}</span>`;
}
// The footer credit lines for the two items on screen: one entry per
// item that has a photograph, assembled from the sidecar (never
// hand-typed — the fetcher wrote them from Commons metadata).
function buildPhotoCredits(pair) {
  const lines = [];
  for (const item of [pair.a, pair.b]) {
    const e = imageFor(item);
    if (e) lines.push({ name: item.name, credit: e.credit || "", licence: e.licence || "", source: e.source || "" });
  }
  return lines;
}
// One digit column of the year roll: a strip holding a counting
// sequence that ends on the real digit, bottom-anchored in its
// window, so the resting state (no transform) already shows the
// true digit. The roll (inc-053, odometer) animates the strip from
// its step count in whole ems to 0, so a frame only ever shows
// whole digits sliding through the window — never a stack, never a
// garbled year. Later columns roll more steps (5 + the column
// index) over a longer duration, so the digits lock in left to
// right: 1___ -> 18__ -> 184_. The scramble this replaces rolled
// every column the same short distance in lockstep, so the year
// flickered through unrelated values.
function buildDigitStrip(digit, colIndex) {
  const d = Number(digit);
  const steps = 5 + (colIndex || 0);
  let spans = "";
  for (let k = 0; k <= steps; k++) spans += `<span>${(((d - steps + k) % 10) + 10) % 10}</span>`;
  return `<span class="digit-window"><span class="digit-strip" data-steps="${steps}">${spans}</span></span>`;
}
// The flip-card markup for one choice button (inc-037 plate anatomy,
// decluttered inc-039 fix2): front = the photo/specification window,
// the wall label with the name, and the accession margin carrying
// the in-flow EARLIEST tag; back = the same colour photograph, and
// the wall label keeping the name with the year joined beneath it
// (inc-053 — the year lives in the label only, never over the
// photograph). The back face
// and the decorative plate pieces are aria-hidden; the button's
// aria-label carries the name.
function buildCardHTML(item, fig) {
  const digits = [...String(item.year)].map(buildDigitStrip).join("");
  const name = escapeHTML(item.name);
  const plate = plateInnerHTML(item, fig, false);
  // Exhibit mounting (inc-039 fix1; decluttered inc-039 fix2;
  // gallery translation inc-052): both faces carry the same
  // assembly — the mat, the fixed 4:3 window, the wall label, and
  // the accession margin.
  // The ★ EARLIEST tag lives in-flow in the accession margin (never
  // over the photo or plaque); the year is presented ONCE on the
  // back, in the wall label beneath the name (inc-053), carrying an
  // empty verdict-mark slot that handlePick fills (✓/✗) on the
  // picked card only.
  const tag = `<span class="earliest-tag" aria-hidden="true" hidden>★ EARLIEST</span>`;
  const front = `<span class="plate-area"><span class="mat-top"></span><span class="photo-window${plate.hasPhoto ? " has-photo" : " is-spec"}"><span class="window-media">${plate.html}</span></span><span class="plaque">${name}</span><span class="accession-line">${accessionFor(item)}${tag}</span></span>`;
  const back = `<span class="plate-area"><span class="mat-top"></span><span class="photo-window back-window"><span class="window-media">${backMediaHTML(item)}</span></span><span class="plaque"><span class="plaque-name">${name}</span><span class="card-year plaque-year"><span class="verdict-mark" aria-hidden="true"></span>${digits}</span></span><span class="accession-line">${tag}</span></span>`;
  return `<span class="card-inner"><span class="card-face card-front">${front}</span><span class="card-face card-back" aria-hidden="true">${back}</span></span>`;
}

// --- Timeline mode (inc-055): endless placement play against the
// photographed bank. Practice only — no daily, no streak, no share;
// the only thing stored is the local best score under its own key
// namespace. The line always ends up correct: a card is graded by
// interval only, and whether the pick was right or wrong it settles
// into its true slot with its year revealed.
const TIMELINE_BEST_KEY = "firstdle.timeline.best";
const TIMELINE_GUARD_YEARS = 10;
const TIMELINE_DEAL_TRIES = 12;

// The deal pool: every dataset item with a photograph in the
// sidecar index, plus Email — its typographic plate is a gallery
// exhibit in its own right (inc-051 call), so it deals too.
function timelinePool(items, index) {
  return items.filter(it => (index && index[it.name]) || it.name === "Email");
}

// The index a card belongs at in a year-sorted line (the count of
// line items with an earlier year). Dataset years are all distinct,
// so the slot is never ambiguous as a position.
function trueSlot(line, item) {
  let n = 0;
  while (n < line.length && line[n].year < item.year) n++;
  return n;
}

// Distance from the card's year to the nearer of its two bounding
// cards on the line (Infinity at an open end of an empty stretch).
function boundingDistance(line, item) {
  const slot = trueSlot(line, item);
  let d = Infinity;
  if (slot > 0) d = Math.min(d, Math.abs(item.year - line[slot - 1].year));
  if (slot < line.length) d = Math.min(d, Math.abs(item.year - line[slot].year));
  return d;
}

// The ambiguity guard (inc-055, required): a placement must never
// hinge on a near-tie, so a card whose year sits within
// TIMELINE_GUARD_YEARS of either bounding card is not dealt.
function isAmbiguousPlacement(line, item) {
  return boundingDistance(line, item) <= TIMELINE_GUARD_YEARS;
}

// Deal one card: sample the unused pool; the first candidate that
// clears the ambiguity guard is dealt. If every sampled candidate
// is ambiguous, the FARTHEST of them (largest bounding distance) is
// dealt instead — bounded retries, never an infinite loop. Returns
// null only when the pool is exhausted.
function dealTimelineCard(line, usedNames, pool, rng) {
  const candidates = pool.filter(it => !usedNames.has(it.name));
  if (!candidates.length) return null;
  let farthest = null, farthestDist = -1;
  for (let t = 0; t < TIMELINE_DEAL_TRIES; t++) {
    const cand = candidates[Math.floor(rng() * candidates.length)];
    const dist = boundingDistance(line, cand);
    if (dist > TIMELINE_GUARD_YEARS) return cand;
    if (dist > farthestDist) { farthest = cand; farthestDist = dist; }
  }
  return farthest;
}

// The wrong-gap marker's identity (inc-056-fix2): a gap is named
// by the card it FOLLOWS (or the start of the line), never by its
// numeric index — inserting the placed card at its true slot
// renumbers every gap after it, which is how the inc-056-fix1
// index-based marker landed one gap left of the tap whenever the
// true slot was left of the tapped gap.
function wrongGapMark(line, gapIndex) {
  return { after: gapIndex === 0 ? null : line[gapIndex - 1].name };
}
function gapIsMarked(mark, line, gapIndex) {
  if (!mark) return false;
  if (mark.after === null) return gapIndex === 0;
  return gapIndex > 0 && line[gapIndex - 1].name === mark.after;
}

function createTimelineRun(anchor) {
  return { line: [anchor], lives: 3, score: 0, over: false, marks: {}, history: [] };
}

// Grade a placement and settle the card: correct keeps the lives
// and scores; wrong costs a life. Either way the card joins the
// line at its TRUE slot, so the line is always correct afterwards.
function applyPlacement(run, item, gapIndex) {
  const slot = trueSlot(run.line, item);
  const correct = gapIndex === slot;
  const line = [...run.line.slice(0, slot), item, ...run.line.slice(slot)];
  const lives = correct ? run.lives : run.lives - 1;
  return { correct, slot, run: {
    line, lives, score: run.score + (correct ? 1 : 0), over: lives <= 0,
    marks: { ...run.marks, [item.name]: correct ? "ok" : "no" },
    history: [...run.history, correct],
  } };
}

// The tally row's markers (inc-056): one per placement, in order —
// the run's record at a glance, in First's verdict colours.
function timelineTallyHTML(history) {
  return history.map(ok => `<span class="tl-tally-mark ${ok ? "mark-ok" : "mark-no"}">${ok ? "✓" : "✗"}</span>`).join("");
}

// The end heading distinguishes the endings (inc-056): a run that
// spent its lives is over, not complete; only a genuinely finished
// line (the pool exhausted) earns the completion wording.
function timelineEndHeading(reason) {
  return reason === "complete" ? "The line is complete" : "Out of lives";
}

function loadTimelineBest(storage) {
  const n = Number(storage.getItem(TIMELINE_BEST_KEY));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

// Record a finished run's score; returns the best afterwards. Only
// ever improves — a weaker run leaves the stored best alone.
function saveTimelineBest(storage, scoreValue) {
  const best = loadTimelineBest(storage);
  if (scoreValue > best) {
    storage.setItem(TIMELINE_BEST_KEY, String(scoreValue));
    return scoreValue;
  }
  return best;
}

// --- Timeline DOM layer (browser-side) ---
let tlRun = null;
let tlCard = null;
let tlUsed = new Set();
let tlPool = [];
let tlIndexPromise = null;
let tlPlacing = false;   // a wrong-gap pause is in flight
let tlWrongMark = null;  // the wrong gap, by boundary identity (inc-056-fix2)
let tlMode = "endless";  // "endless" | "daily" (inc-059)
let tlDaily = null;      // { date, sequence } while a daily run is open
let tlDailyIndex = 0;    // next sequence card to deal (daily)
let tlUpcoming = null;   // the pre-dealt next card (endless, inc-059-fix2)
let tlDealAnimatedFor = null;  // the deal the entrance last ran for

// Preload a card's photograph during the current turn
// (inc-059-fix2), so a dealt card never arrives as a blank
// rectangle with the photo popping in later. A failed preload
// needs no handling: the card's own image falls back to the
// typographic plate, as it always has.
function preloadTimelineImage(item) {
  if (!item) return;
  const entry = imageFor(item);
  if (entry && typeof Image === "function") {
    const im = new Image();
    im.src = entry.file;
  }
}
let tlPrevLives = 3;     // for the lost-life pulse

function timelineCardHTML(item, withYear, mark) {
  const plate = plateInnerHTML(item, 0, false);
  const marker = mark ? ` <span class="tl-mark ${mark === "ok" ? "mark-ok" : "mark-no"}">${mark === "ok" ? "✓" : "✗"}</span>` : "";
  return `<span class="tl-card${withYear ? " is-placed" : ""}"><span class="photo-window${plate.hasPhoto ? " has-photo" : " is-spec"}"><span class="window-media">${plate.html}</span></span><span class="tl-label"><span class="tl-name">${escapeHTML(item.name)}</span>${withYear ? `<span class="tl-year">${item.year}${marker}</span>` : ""}</span></span>`;
}

function renderTimelineHud() {
  document.getElementById("tl-score").textContent = `Placed: ${tlRun.score}`;
  const livesEl = document.getElementById("tl-lives");
  if (tlMode === "daily") {
    // No strikes in the Daily (inc-060): the dots do not render.
    livesEl.innerHTML = "";
    livesEl.hidden = true;
    livesEl.removeAttribute("aria-label");
  } else {
    livesEl.hidden = false;
    livesEl.innerHTML = [0, 1, 2].map(i => `<span class="tl-life${i < tlRun.lives ? " on" : ""}"></span>`).join("");
    livesEl.setAttribute("aria-label", `${tlRun.lives} ${tlRun.lives === 1 ? "life" : "lives"} remaining`);
    if (tlRun.lives < tlPrevLives) {
      const lost = livesEl.children[tlRun.lives];
      if (lost) lost.classList.add("just-lost");
    }
  }
  tlPrevLives = tlRun.lives;
  const best = loadTimelineBest(gameStorage());
  document.getElementById("tl-best").textContent = tlMode === "daily" && tlDaily
    ? `Puzzle #${timelineDailyPuzzleNumber(tlDaily.date)}`
    : best > 0 ? `Best: ${best}` : "";
  document.getElementById("tl-tally").innerHTML = timelineTallyHTML(tlRun.history);
}

function renderTimelineDeal() {
  document.getElementById("tl-deal").innerHTML = tlCard && !tlRun.over
    ? `<div class="tl-deal-card">${timelineCardHTML(tlCard, false)}</div>` : "";
  // Deal-in (inc-059, strengthened inc-059-fix2): the new card
  // drops in from above the line — 48px of travel over 550ms —
  // animated on the real element AFTER it is in the DOM and has
  // painted once (starting in the same frame as the innerHTML
  // swap left the card first seen already at rest). Only a NEW
  // deal animates; the settle's re-render of the same card does
  // not. Full motion only.
  const dealt = document.querySelector(".tl-deal-card");
  const isNewDeal = !!tlCard && tlCard.name !== tlDealAnimatedFor;
  if (isNewDeal) tlDealAnimatedFor = tlCard.name;
  if (dealt && isNewDeal && motionSetting === "full" && typeof dealt.animate === "function") {
    const startEntrance = () => {
      const a = dealt.animate([
        { transform: "translateY(-48px) scale(0.94)", opacity: 0 },
        { transform: "translateY(0px) scale(1)", opacity: 1 },
      ], { duration: 550, easing: "cubic-bezier(.2,.7,.25,1)" });
      if (a && a.finished) a.finished.catch(() => {});
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => requestAnimationFrame(startEntrance));
    else setTimeout(startEntrance, 30);
  }
}

// The line only (inc-056 split): a placement re-renders the line
// once with the settled card's verdict treatment, and dealing the
// next card must not rebuild it — the treatment is held for a
// readable beat, then eased back, leaving the permanent marker.
// The line's markup (inc-058 factored it out of the renderer so
// the wrapped structure is pinnable): the line flows as UNITS —
// each gap is grouped with the card it PRECEDES, and the end gap
// stands alone as the final unit. Flex-wrap can therefore only
// ever break BETWEEN units: a gap always renders immediately
// left of its own card, never orphaned at a row's end or start,
// and reading order is simply the DOM order, row after row.
function buildTimelineLineHTML(line, marks, over, wrongMark, newName, verdictClass) {
  const gapLabel = (i) => i === 0
    ? `Place at the start, before ${line[0].name}`
    : i === line.length
    ? `Place at the end, after ${line[line.length - 1].name}`
    : `Place between ${line[i - 1].name} and ${line[i].name}`;
  const gapHTML = (i) => {
    const wrong = gapIsMarked(wrongMark, line, i);
    return `<button class="tl-gap${wrong ? " tl-gap-wrong" : ""}" type="button" data-gap="${i}"${over ? " disabled" : ""} aria-label="${escapeHTML(gapLabel(i))}"><span class="tl-gap-mark" aria-hidden="true">${wrong ? "✗" : "+"}</span></button>`;
  };
  const slotHTML = (it) => {
    const isNew = newName === it.name;
    const badge = isNew ? `<span class="tl-verdict ${verdictClass === "tl-ok" ? "mark-ok" : "mark-no"}" aria-hidden="true">${verdictClass === "tl-ok" ? "✓" : "✗"}</span>` : "";
    return `<span class="tl-slot${isNew ? " is-new " + verdictClass : ""}" data-name="${escapeHTML(it.name)}">${badge}${timelineCardHTML(it, true, marks[it.name])}</span>`;
  };
  const parts = [];
  for (let i = 0; i < line.length; i++) {
    parts.push(`<span class="tl-unit">${gapHTML(i)}${slotHTML(line[i])}</span>`);
  }
  parts.push(`<span class="tl-unit tl-unit-end">${gapHTML(line.length)}</span>`);
  return parts.join("");
}

function renderTimelineLine(newName, verdictClass) {
  const lineEl = document.getElementById("tl-line");
  lineEl.classList.toggle("is-over", !!tlRun.over);
  lineEl.innerHTML = buildTimelineLineHTML(tlRun.line, tlRun.marks, tlRun.over, tlWrongMark, newName, verdictClass);
  lineEl.querySelectorAll(".tl-gap").forEach(btn => {
    btn.addEventListener("click", () => placeTimeline(Number(btn.dataset.gap)));
  });
  const newEl = newName ? lineEl.querySelector(".tl-slot.is-new") : null;
  if (newEl) { // inc-074-fix1: the same gentle glide, landing on the placed card; reduced motion keeps the instant scroll
    if (motionSetting === "full") glideScrollToEl(newEl, 48);
    else newEl.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
}

function renderTimeline(newName, verdictClass) {
  renderTimelineHud();
  renderTimelineDeal();
  renderTimelineLine(newName, verdictClass);
}

// Retire the wrong-gap marker: state cleared, and the rendered
// gap patched back to its resting disc without a line re-render
// (a re-render would cut the settled card's verdict treatment).
// Called when the next placement is made — the marker holds from
// its tap until then — and as hygiene when a run ends or begins.
function clearWrongGapMark() {
  tlWrongMark = null;
  const gapEl = document.querySelector(".tl-gap.tl-gap-wrong");
  if (gapEl) {
    gapEl.classList.remove("tl-gap-wrong");
    const m = gapEl.querySelector(".tl-gap-mark");
    if (m) m.textContent = "+";
  }
}

function dealNextTimelineCard() {
  if (tlMode === "daily" && tlDaily) {
    if (tlDailyIndex >= tlDaily.sequence.cards.length) { endTimelineRun("complete"); return; }
    tlCard = tlDaily.sequence.cards[tlDailyIndex++];
    renderTimelineDeal();
    preloadTimelineImage(tlDaily.sequence.cards[tlDailyIndex]);
    return;
  }
  // Endless: the next card is pre-dealt one turn ahead — against
  // the line as it will stand, since the current card always
  // settles at its true slot — purely so its photograph can
  // preload during this turn. It is dealt for real next turn.
  tlCard = tlUpcoming || dealTimelineCard(tlRun.line, tlUsed, tlPool, Math.random);
  tlUpcoming = null;
  if (!tlCard) { endTimelineRun("complete"); return; }
  renderTimelineDeal();
  const simLine = [...tlRun.line];
  simLine.splice(trueSlot(simLine, tlCard), 0, tlCard);
  const simUsed = new Set(tlUsed);
  simUsed.add(tlCard.name);
  tlUpcoming = dealTimelineCard(simLine, simUsed, tlPool, Math.random);
  preloadTimelineImage(tlUpcoming);
}

// Persist the daily run after every placement (inc-059): an
// unfinished run resumes the same day; a finished one locks.
function persistTimelineDaily(done) {
  if (tlMode !== "daily" || !tlDaily) return;
  saveTimelineDailyRecord(gameStorage(), tlDaily.date, {
    done: !!done,
    score: tlRun.score,
    lives: tlRun.lives,
    line: tlRun.line.map(i => i.name),
    marks: tlRun.marks,
    history: tlRun.history,
  });
}

function placeTimeline(gapIndex) {
  if (!tlRun || tlRun.over || !tlCard || tlPlacing) return;
  const item = tlCard;
  clearWrongGapMark();
  const correct = gapIndex === trueSlot(tlRun.line, item);
  if (!correct) {
    tlWrongMark = wrongGapMark(tlRun.line, gapIndex);
    // Wrong gap (inc-056): mark the chosen gap with the red ✗
    // first and hold a beat, so "where you put it" registers
    // before the card flies to "where it belongs".
    tlPlacing = true;
    const gapBtn = document.querySelector(`.tl-gap[data-gap="${gapIndex}"]`);
    if (gapBtn) {
      gapBtn.classList.add("tl-gap-wrong");
      const m = gapBtn.querySelector(".tl-gap-mark");
      if (m) m.textContent = "✗";
      const ghost = document.createElement("span");
      ghost.className = "tl-ghost";
      ghost.innerHTML = timelineCardHTML(item, false) + '<span class="tl-verdict mark-no" aria-hidden="true">✗</span>';
      gapBtn.appendChild(ghost);
    }
    setTimeout(() => { tlPlacing = false; settleTimelinePlacement(item, gapIndex); }, 500);
    return;
  }
  settleTimelinePlacement(item, gapIndex);
}

function timelineRowCount() {
  const tops = new Set();
  document.querySelectorAll(".tl-unit").forEach(u => { if (typeof u.offsetTop === "number") tops.add(u.offsetTop); });
  return tops.size;
}

function settleTimelinePlacement(item, gapIndex) {
  const rowsBefore = timelineRowCount();
  const { correct, run } = applyPlacement(tlRun, item, gapIndex);
  tlRun = run;
  if (tlMode === "daily") tlRun = normaliseDailyRun(tlRun);
  tlUsed.add(item.name);
  tlCard = null;
  renderTimelineHud();
  renderTimelineLine(item.name, correct ? "tl-ok" : "tl-no");
  // Settle-in (inc-056-fix1): the card arrives at its true slot
  // with a short fade + settle from a few pixels up — no travel
  // across the line. The inc-055/056 cross-line flight clipped at
  // the line's overflow box and slid behind neighbouring cards,
  // hiding the label mid-flight; a clean flight over a scrolling
  // line can't be guaranteed, so legibility wins: the chosen gap's
  // mark says "where you put it", the settle-in says "where it
  // belongs", and nothing is ever occluded.
  const slotEl = document.querySelector(".tl-slot.is-new");
  if (slotEl && motionSetting === "full" && typeof slotEl.animate === "function") {
    const arrive = slotEl.animate([
      { transform: "translateY(8px)", opacity: 0 },
      { transform: "translateY(0px)", opacity: 1 },
    ], { duration: 260, easing: "cubic-bezier(.25,.8,.25,1)" });
    if (arrive && arrive.finished) arrive.finished.catch(() => {});
  }
  // The verdict treatment is held long enough to read (inc-056),
  // then eased back to the normal label — the small permanent
  // marker in the label stays for the rest of the run. The timeout
  // is name-guarded: a later placement's treatment is never cut
  // short by an earlier placement's timer.
  const placedName = item.name;
  setTimeout(() => {
    const el = document.querySelector(".tl-slot.is-new");
    if (el && el.dataset.name === placedName) el.classList.remove("is-new", "tl-ok", "tl-no");
  }, 1500);
  // Verdict pop (inc-059): the badge lands with a small stamp.
  const badge = document.querySelector(".tl-slot.is-new .tl-verdict");
  if (badge && motionSetting === "full" && typeof badge.animate === "function") {
    const pop = badge.animate([
      { transform: "scale(0.4)" }, { transform: "scale(1.18)", offset: 0.6 }, { transform: "scale(1)" },
    ], { duration: 260, easing: "ease-out" });
    if (pop && pop.finished) pop.finished.catch(() => {});
  }
  // Line growth (inc-059): if this placement wrapped the line to
  // a new row, the new row reveals instead of jumping in.
  if (motionSetting === "full" && timelineRowCount() > rowsBefore) {
    const units = [...document.querySelectorAll(".tl-unit")];
    const maxTop = Math.max(...units.map(u => u.offsetTop || 0));
    units.filter(u => (u.offsetTop || 0) === maxTop).forEach((u, i) => {
      if (typeof u.animate !== "function") return;
      const a = u.animate([
        { opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0px)" },
      ], { duration: 300, delay: 60 * i, easing: "ease-out" });
      if (a && a.finished) a.finished.catch(() => {});
    });
  }
  announce(tlMode === "daily"
    ? (correct
      ? `Correct. ${item.name}, ${item.year}, placed. Score ${tlRun.score} of ${TIMELINE_DAILY_CARDS}.`
      : `${item.name} belongs at ${item.year}. Score ${tlRun.score} of ${TIMELINE_DAILY_CARDS}.`)
    : (correct
      ? `Correct. ${item.name}, ${item.year}, placed. Score ${tlRun.score}. ${tlRun.lives} ${tlRun.lives === 1 ? "life" : "lives"} left.`
      : `${item.name} belongs at ${item.year}. ${tlRun.lives} ${tlRun.lives === 1 ? "life" : "lives"} left.`));
  persistTimelineDaily(false);
  if (tlRun.over) { endTimelineRun("lives"); return; }
  if (tlMode === "daily" && tlRun.history.length >= TIMELINE_DAILY_CARDS) { endTimelineRun("complete"); return; }
  dealNextTimelineCard();
}

// The end-of-run sweep (inc-059): one highlight pass travels the
// finished line left to right before the end panel arrives.
// Returns how many units were swept (0 under reduced motion).
function sweepTimelineLine() {
  if (motionSetting !== "full") return 0;
  // The wash is a CSS animation on the placed slots, staggered by
  // timers (inc-059-fix3): the stagger and the end panel's delay
  // now run on ONE clock, and the tint is painted by the CSS
  // engine — the surface and the mechanism the verdict tints
  // already proved visible — instead of WAAPI keyframes carrying
  // CSS variables, which engines resolve inconsistently.
  const slots = [...document.querySelectorAll(".tl-line .tl-slot")];
  slots.forEach((slot, i) => {
    setTimeout(() => {
      slot.classList.add("sweeping");
      setTimeout(() => slot.classList.remove("sweeping"), 550);
    }, i * 120);
  });
  return slots.length ? (slots.length - 1) * 120 + 500 : 0;
}

// The daily end panel (inc-059), shared by the run's end and by
// re-entering a finished (locked) daily.
function showDailyEndPanel(rec, reason) {
  const stats = timelineDailyStats(gameStorage(), tlDaily ? tlDaily.date : getTodayDateString());
  document.getElementById("tl-end-title").textContent = timelineEndHeading(reason);
  document.getElementById("tl-final-score").textContent = `You placed ${rec.score} of ${TIMELINE_DAILY_CARDS} correctly.`;
  document.getElementById("tl-final-best").textContent = `Daily best: ${stats.best}/${TIMELINE_DAILY_CARDS} · Day streak: ${stats.currentStreak}`;
  document.getElementById("tl-share-btn").hidden = false;
  document.getElementById("tl-share-status").textContent = "";
  document.getElementById("tl-share-text").hidden = true;
  document.getElementById("tl-again-btn").hidden = true;
  document.getElementById("tl-play-endless-btn").hidden = false;
  document.getElementById("tl-end").hidden = false;
}

function endTimelineRun(reason) {
  clearWrongGapMark();
  if (tlMode === "daily") persistTimelineDaily(true);
  const bestBefore = loadTimelineBest(gameStorage());
  const best = tlMode === "daily" ? bestBefore : saveTimelineBest(gameStorage(), tlRun.score);
  // Reserve the dealt area's exact height before clearing it
  // (inc-059-fix2): the strip no longer jumps up when the panel
  // arrives. Begin clears the reservation again.
  const dealEl = document.getElementById("tl-deal");
  if (dealEl.offsetHeight) dealEl.style.minHeight = `${dealEl.offsetHeight}px`;
  dealEl.innerHTML = "";
  // The prompt reserves its height the same way (inc-059-fix3):
  // it sits between the dealt area and the line, and hiding it
  // outright collapsed ~33px and jumped the strip — in one live
  // run shrinking the page enough to drop the scrollbar and
  // rewrap the line. With both heights held, the page is stable
  // until the panel adds its own height below the line.
  const promptEl = document.getElementById("tl-prompt");
  if (promptEl.offsetHeight) promptEl.style.minHeight = `${promptEl.offsetHeight}px`;
  promptEl.hidden = true;
  const showPanel = () => {
    if (tlMode === "daily") {
      showDailyEndPanel({ score: tlRun.score, lives: tlRun.lives }, reason);
    } else {
      document.getElementById("tl-end-title").textContent = timelineEndHeading(reason);
      document.getElementById("tl-final-score").textContent = `You placed ${tlRun.score} ${tlRun.score === 1 ? "card" : "cards"} correctly.`;
      document.getElementById("tl-final-best").textContent = tlRun.score > bestBefore ? `Best: ${best} — a new best.` : `Best: ${best}.`;
      document.getElementById("tl-share-btn").hidden = true;
      document.getElementById("tl-again-btn").hidden = false;
      document.getElementById("tl-play-endless-btn").hidden = true;
      document.getElementById("tl-end").hidden = false;
    }
    renderTimelineHud();
    // The end summary replaces the last placement's status in the
    // live region (inc-056 stale-status fix) — it never lingers.
    announce(reason === "complete"
      ? `Timeline complete. You placed ${tlRun.score} cards correctly. Best: ${tlMode === "daily" ? timelineDailyStats(gameStorage(), tlDaily.date).best : best}.`
      : `Out of lives. You placed ${tlRun.score} cards correctly. Best: ${tlMode === "daily" ? timelineDailyStats(gameStorage(), tlDaily.date).best : best}.`);
    document.getElementById(tlMode === "daily" ? "tl-share-btn" : "tl-again-btn").focus({ preventScroll: true });
  };
  const sweepMs = sweepTimelineLine();
  if (sweepMs > 0) setTimeout(showPanel, sweepMs);
  else showPanel();
}

function showTimelineChoice() {
  if (flushUpdateReload()) return;
  document.getElementById("tl-play").hidden = true;
  document.getElementById("tl-choice").hidden = false;
  renderTimelineChoice();
}

function showTimelinePlay() {
  document.getElementById("tl-choice").hidden = true;
  document.getElementById("tl-play").hidden = false;
}

// The room's front desk (inc-059): the daily's state for today —
// ready, in progress, or done with its score — and the daily
// record line, in the gallery manner.
function renderTimelineChoice() {
  const date = getTodayDateString();
  const rec = loadTimelineDailyRecord(gameStorage(), date);
  const btn = document.getElementById("tl-daily-btn");
  const state = document.getElementById("tl-daily-state");
  const num = timelineDailyPuzzleNumber(date);
  if (num === null) {
    btn.disabled = true;
    state.textContent = "The daily Timeline begins on 6 December 2026.";
  } else if (rec && isTimelineDailyFinished(rec)) {
    btn.disabled = true;
    state.textContent = `Done for today — you scored ${rec.score}/${TIMELINE_DAILY_CARDS}. Next puzzle tomorrow.`;
  } else if (rec) {
    btn.disabled = false;
    state.textContent = `In progress — ${rec.history.length} of ${TIMELINE_DAILY_CARDS} placed.`;
  } else {
    btn.disabled = false;
    state.textContent = `Puzzle #${num} is ready.`;
  }
  const stats = timelineDailyStats(gameStorage(), date);
  document.getElementById("tl-records").textContent = stats.played > 0
    ? `Daily record — played ${stats.played} · best ${stats.best}/${TIMELINE_DAILY_CARDS} · streak ${stats.currentStreak} (best ${stats.bestStreak})`
    : "";
}

function timelineRunFromRecord(rec, pool) {
  const byName = new Map(pool.map(it => [it.name, it]));
  const line = rec.line.map(n => byName.get(n)).filter(Boolean);
  return { line, lives: rec.lives, score: rec.score, over: false, marks: rec.marks, history: rec.history };
}

function beginTimelineDaily(index) {
  const date = getTodayDateString();
  const pool = timelinePool(INVENTIONS, index);
  let avoid = null;
  try { avoid = timelineDailyAvoidSet(date, frozenSchedule); } catch (_) { avoid = null; }
  const sequence = timelineDailySequence(date, pool, avoid);
  if (!sequence) { showTimelineChoice(); return; }
  tlMode = "daily";
  tlDaily = { date, sequence };
  tlUpcoming = null;
  tlDealAnimatedFor = null;
  tlPool = pool;
  const rec = loadTimelineDailyRecord(gameStorage(), date);
  document.getElementById("tl-deal").style.minHeight = "";
  document.getElementById("tl-prompt").style.minHeight = "";
  document.getElementById("tl-end").hidden = true;
  document.getElementById("tl-prompt").hidden = false;
  showTimelinePlay();
  if (rec && isTimelineDailyFinished(rec)) {
    // Locked: the finished line stands as the record, with its
    // end panel — no replay until tomorrow.
    tlRun = normaliseDailyRun(timelineRunFromRecord(rec, pool));
    tlUsed = new Set(tlRun.line.map(i => i.name));
    tlWrongMark = null;
    tlCard = null;
    renderTimeline(null, "");
    document.getElementById("tl-prompt").hidden = true;
    showDailyEndPanel(rec, "complete");
    return;
  }
  if (rec) {
    tlRun = normaliseDailyRun(timelineRunFromRecord(rec, pool));
    tlDailyIndex = rec.history.length;
  } else {
    tlRun = createTimelineRun(sequence.anchor);
    tlDailyIndex = 0;
  }
  tlUsed = new Set(tlRun.line.map(i => i.name));
  tlWrongMark = null;
  tlPrevLives = tlRun.lives;
  tlPlacing = false;
  renderTimeline(null, "");
  dealNextTimelineCard();
  document.getElementById("timeline-title").focus();
}

function beginTimelineRun(index) {
  tlMode = "endless";
  tlDaily = null;
  showTimelinePlay();
  tlPool = timelinePool(INVENTIONS, index);
  const anchor = tlPool[Math.floor(Math.random() * tlPool.length)];
  tlUsed = new Set([anchor.name]);
  tlRun = createTimelineRun(anchor);
  tlWrongMark = null;
  tlPrevLives = 3;
  tlPlacing = false;
  tlUpcoming = null;
  tlDealAnimatedFor = null;
  document.getElementById("tl-deal").style.minHeight = "";
  document.getElementById("tl-prompt").style.minHeight = "";
  document.getElementById("tl-end").hidden = true;
  document.getElementById("tl-prompt").hidden = false;
  renderTimeline(null, "");
  dealNextTimelineCard();
  document.getElementById("timeline-title").focus();
}

// Update reloads and the Timeline room (inc-056-fix1, item 5):
// the page-side controllerchange reload used to fire the moment a
// new worker took over — including mid-Timeline-run, which reads
// as the run "reverting home on its own" (Timeline state is
// session-only, and a reload lands on the start screen). While the
// Timeline room is on screen the reload is deferred; it fires when
// the player leaves the room (Change mode) or starts again from
// the end panel. Everywhere else it reloads immediately, exactly
// as before. (The worker-side rescue navigate cannot be deferred
// from the page, but it only targets clients that never ack — a
// healthy current build acks at once, so the page reload is the
// operative path.)
let tlUpdateReloadPending = false;
function timelineRoomOpen() {
  const el = document.getElementById("timeline-screen");
  return !!el && !el.hidden;
}
function requestUpdateReload() {
  if (timelineRoomOpen()) { tlUpdateReloadPending = true; return; }
  window.location.reload();
}
function flushUpdateReload() {
  if (!tlUpdateReloadPending) return false;
  tlUpdateReloadPending = false;
  window.location.reload();
  return true;
}

function startTimeline() {
  document.getElementById("start-screen").hidden = true;
  document.getElementById("game").hidden = true;
  document.getElementById("end-screen").hidden = true;
  document.getElementById("timeline-screen").hidden = false;
  if (!tlIndexPromise) tlIndexPromise = loadImageIndex(fetch);
  tlIndexPromise.then(index => setImageIndex(index)).catch(() => {});
  showTimelineChoice();
  document.getElementById("timeline-title").focus();
}

// The daily share (inc-059), mirroring First's share flow.
let tlShareInProgress = false;
async function handleTimelineShare() {
  if (tlShareInProgress || tlMode !== "daily" || !tlDaily || !tlRun) return;
  tlShareInProgress = true;
  try {
    const text = buildTimelineShareText(tlDaily.date, tlRun.score, tlRun.history);
    const shareTextEl = document.getElementById("tl-share-text");
    shareTextEl.value = text;
    const shareFn = typeof navigator !== "undefined" && typeof navigator.share === "function"
      ? navigator.share.bind(navigator) : undefined;
    const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    const outcome = await shareText(text, shareFn, clipboard);
    if (outcome === "shared") {
      shareTextEl.hidden = true;
      document.getElementById("tl-share-status").textContent = "Shared!";
      announce("Results shared.");
    } else if (outcome === "cancelled") {
      shareTextEl.hidden = true;
      document.getElementById("tl-share-status").textContent = "Share cancelled";
      announce("Share cancelled.");
    } else if (outcome === "copied") {
      shareTextEl.hidden = true;
      document.getElementById("tl-share-status").textContent = "Copied to clipboard!";
      announce("Results copied to clipboard.");
    } else {
      shareTextEl.hidden = false;
      shareTextEl.select();
      document.getElementById("tl-share-status").textContent = "Clipboard unavailable — copy the text below:";
      announce("Clipboard unavailable. The share text is shown for manual copying.");
    }
  } finally { tlShareInProgress = false; }
}

// --- Player stats (inc-057): the anonymous per-day score counter.
// A tiny Worker (source: stats-worker/ in the repo) keeps one score
// histogram per date. The game NEVER depends on it: every failure
// path below resolves to null and the end screen stays exactly as
// it was. Daily only — Free Play and Timeline never submit.
const STATS_BASE = "https://stats.firstdle.io";
const STATS_MIN_N = 20; // below this many players, no percentile is shown anywhere

function statsSubmittedKey(dateString) {
  return `firstdle.stats.submitted.${dateString}`;
}

// "Better than P%": players strictly below your score plus half of
// those tied at it, over everyone — suppressed entirely below
// STATS_MIN_N players, when a percentage would be noise.
function betterThanPercent(counts, scoreValue) {
  const n = counts.reduce((a, b) => a + b, 0);
  if (n < STATS_MIN_N) return null;
  const below = counts.slice(0, scoreValue).reduce((a, b) => a + b, 0);
  return Math.round(100 * (below + 0.5 * counts[scoreValue]) / n);
}

function validDayStats(data) {
  return data && Array.isArray(data.counts) && data.counts.length === 7 &&
    data.counts.every(c => Number.isFinite(c) && c >= 0) && Number.isFinite(data.n) &&
    Number.isFinite(data.average) ? data : null;
}

// Submit today's score once per date and return the day's stats
// (or null on any failure). The guard key is set BEFORE the fetch,
// so a reload mid-flight never double-counts; a later call for the
// same date only reads (GET), never re-submits.
async function submitDailyStats(storage, dateString, scoreValue, fetchFn, base) {
  try {
    let res;
    if (storage.getItem(statsSubmittedKey(dateString))) {
      res = await fetchFn(`${base}/stats?date=${encodeURIComponent(dateString)}`);
    } else {
      storage.setItem(statsSubmittedKey(dateString), "1");
      res = await fetchFn(`${base}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateString, score: scoreValue }),
      });
    }
    if (!res || !res.ok) return null;
    return validDayStats(await res.json());
  } catch (_) { return null; }
}

// The distribution graph: seven bars (scores 0-6), heights by share
// of the day's players normalised to the largest bucket, your own
// bar in vermilion, the rest charcoal.
function buildStatsGraphHTML(stats, myScore) {
  const max = Math.max(...stats.counts, 1);
  const cols = stats.counts.map((c, i) => {
    const h = c === 0 ? 0 : Math.max(6, Math.round(100 * c / max));
    return `<span class="stats-col"><span class="stats-count">${c > 0 ? c : ""}</span><span class="stats-bar${i === myScore ? " mine" : ""}" style="height:${h}%"></span><span class="stats-label">${i}</span></span>`;
  }).join("");
  return `<div class="stats-graph" role="img" aria-label="Today's score distribution">${cols}</div>`;
}

function buildStatsLines(stats, myScore) {
  const lines = [`Average today: ${stats.average.toFixed(1)} / 6 · ${stats.n} players today`];
  const p = betterThanPercent(stats.counts, myScore);
  if (p !== null) lines.push(`You scored better than ${p}% of players today`);
  return lines;
}

// The share text gains the percentile line only when one is
// available at share time; otherwise it is byte-for-byte the
// existing text.
function shareTextWithPercentile(text, p) {
  return p === null || p === undefined ? text : `${text}\nBetter than ${p}% of players today`;
}

// --- Player stats DOM layer (browser-side) ---
let dailyPercentile = null;

function fetchWithTimeout(url, options) {
  if (typeof AbortController === "undefined") return fetch(url, options);
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 4000);
  return fetch(url, { ...(options || {}), signal: ctl.signal }).finally(() => clearTimeout(timer));
}

function resetDailyStats() {
  dailyPercentile = null;
  const box = document.getElementById("daily-stats");
  if (box) { box.hidden = true; box.innerHTML = ""; }
}

// Fire-and-forget from the Daily end screen: submit, then render
// the graph when the stats arrive. Any failure leaves the end
// screen exactly as it was (the box stays hidden and empty).
async function loadDailyStats(dateString, scoreValue) {
  resetDailyStats();
  const stats = await submitDailyStats(gameStorage(), dateString, scoreValue,
    (u, o) => fetchWithTimeout(u, o), STATS_BASE);
  if (!stats) return;
  dailyPercentile = betterThanPercent(stats.counts, scoreValue);
  const box = document.getElementById("daily-stats");
  if (!box) return;
  box.innerHTML = buildStatsGraphHTML(stats, scoreValue) +
    buildStatsLines(stats, scoreValue).map(t => `<p class="stats-line">${t}</p>`).join("");
  box.hidden = false;
}

// --- Daily Timeline (inc-059): one deterministic run per day.
// The whole run — anchor + 10 cards in deal order — is precomputed
// from the date seed by simulating correct play, with the SAME
// ambiguity guard as endless dealing (a candidate within
// TIMELINE_GUARD_YEARS of a bounding card in the simulated line is
// skipped). Everyone gets the same sequence. The daily exists from
// TIMELINE_DAILY_START forward; earlier dates serve no daily.
const TIMELINE_DAILY_START = "2026-12-06";
const TIMELINE_DAILY_CARDS = 10;
const TIMELINE_DAILY_PREFIX = "firstdle.timeline.daily.";

// inc-080: from this date the Daily Timeline leaves out the day's Daily
// items. Earlier dates keep the sequence they were dealt (the original
// avoid loop read pair.a on array pairs, always threw, and so never
// avoided anything). Changing a date that may already have been dealt
// would break resumed runs, so this date never moves backwards.
const TIMELINE_AVOID_FROM = "2026-12-21";

// The names the Daily Timeline avoids on a date: the items the Daily
// serves that day (its first TOTAL_ROUNDS pairs), or null before
// TIMELINE_AVOID_FROM or without a schedule.
function timelineDailyAvoidSet(dateString, schedule) {
  if (!schedule || typeof dateString !== "string" || dateString < TIMELINE_AVOID_FROM) return null;
  const names = new Set();
  for (const [a, b] of getDailyPairs(dateString, schedule).slice(0, TOTAL_ROUNDS)) {
    names.add(a.name);
    names.add(b.name);
  }
  return names;
}

function timelineDailyKey(dateString) {
  return TIMELINE_DAILY_PREFIX + dateString;
}

// Puzzle number: 1 on the start date, +1 per day after. null
// before the start date.
function timelineDailyPuzzleNumber(dateString) {
  if (typeof dateString !== "string" || dateString < TIMELINE_DAILY_START) return null;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.floor((parse(dateString) - parse(TIMELINE_DAILY_START)) / 86400000) + 1;
}

function timelineDailySequence(dateString, pool, avoidNames) {
  if (timelineDailyPuzzleNumber(dateString) === null || !Array.isArray(pool) || pool.length < TIMELINE_DAILY_CARDS + 1) return null;
  let effective = pool;
  if (avoidNames && avoidNames.size) {
    const filtered = pool.filter(it => !avoidNames.has(it.name));
    if (filtered.length >= TIMELINE_DAILY_CARDS + 1) effective = filtered;
  }
  const rng = mulberry32(seedFromDate(dateString + ":timeline-daily"));
  const anchor = effective[Math.floor(rng() * effective.length)];
  const line = [anchor];
  const used = new Set([anchor.name]);
  const cards = [];
  while (cards.length < TIMELINE_DAILY_CARDS) {
    let chosen = null, farthest = null, farthestDist = -1;
    for (let t = 0; t < 400 && !chosen; t++) {
      const cand = effective[Math.floor(rng() * effective.length)];
      if (used.has(cand.name)) continue;
      const d = boundingDistance(line, cand);
      if (d > TIMELINE_GUARD_YEARS) chosen = cand;
      else if (d > farthestDist) { farthest = cand; farthestDist = d; }
    }
    const card = chosen || farthest;
    if (!card) return null;
    cards.push(card);
    used.add(card.name);
    line.splice(trueSlot(line, card), 0, card);
  }
  return { anchor, cards };
}

// Records: one JSON record per date in the daily namespace —
// { done, score, lives, line: [names], marks, history } — written
// on every placement, so an unfinished run resumes where it left
// off and a finished one locks. First's keys and the endless best
// live elsewhere and are never touched.
// The Daily has no strikes (inc-060): a daily record counts as
// FINISHED only when all ten cards were placed. A run that
// "ended" on strikes under the old rules with fewer than ten
// placed is in progress — resumable today under the new rules.
function isTimelineDailyFinished(rec) {
  return !!rec && Array.isArray(rec.history) && rec.history.length >= TIMELINE_DAILY_CARDS;
}

// Whatever a placement did to the shared run state, a daily run
// keeps its lives and is never over early (inc-060): the run
// state the Daily plays by. Endless never passes through here.
function normaliseDailyRun(run) {
  return { ...run, lives: 3, over: false };
}

function saveTimelineDailyRecord(storage, dateString, record) {
  storage.setItem(timelineDailyKey(dateString), JSON.stringify(record));
}
function loadTimelineDailyRecord(storage, dateString) {
  try {
    const rec = JSON.parse(storage.getItem(timelineDailyKey(dateString)));
    return rec && Array.isArray(rec.line) && Array.isArray(rec.history) && rec.marks && typeof rec.marks === "object" ? rec : null;
  } catch (_) { return null; }
}
function getTimelineDailyDates(storage) {
  const dates = [];
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i);
    if (k && k.startsWith(TIMELINE_DAILY_PREFIX)) {
      const dateString = k.slice(TIMELINE_DAILY_PREFIX.length);
      const rec = loadTimelineDailyRecord(storage, dateString);
      if (isTimelineDailyFinished(rec)) dates.push(dateString);
    }
  }
  return dates.sort();
}
function timelineDailyStats(storage, todayStr) {
  const dates = getTimelineDailyDates(storage);
  const done = new Set(dates);
  let best = 0;
  for (const d of dates) {
    const rec = loadTimelineDailyRecord(storage, d);
    if (rec && rec.score > best) best = rec.score;
  }
  const prev = (s) => previousDateString(s);
  let current = 0;
  let cursor = done.has(todayStr) ? todayStr : prev(todayStr);
  while (done.has(cursor)) { current++; cursor = prev(cursor); }
  let bestStreak = 0, runLen = 0;
  for (let i = 0; i < dates.length; i++) {
    runLen = i > 0 && prev(dates[i]) === dates[i - 1] ? runLen + 1 : 1;
    if (runLen > bestStreak) bestStreak = runLen;
  }
  return { played: dates.length, best, currentStreak: current, bestStreak };
}

// The daily share text, in First's share style.
function buildTimelineShareText(dateString, scoreValue, history) {
  const n = timelineDailyPuzzleNumber(dateString);
  if (n === null) return "";
  const row = buildOutcomeRow(history, scoreValue, TIMELINE_DAILY_CARDS);
  return `Firstdle Timeline #${n} · ${scoreValue}/${TIMELINE_DAILY_CARDS}` + (row ? `\n${row}` : "") + `\nfirstdle.io`;
}

// --- Cabinet (inc-082; free typing inc-083): a daily where each round
// names an invention (year hidden) and the player types any invention
// they think was made closest in date to it. Answers come from the
// catalogue: the 150 sourced exhibits plus CABINET_EXTRA below, each
// with other names and spellings. Points fall smoothly with the years
// off; each answer gets a museum tier and the day a rank. Same seven
// anchors for everyone on a date; answers persist per date.
const CABINET_ROUNDS = 7;
const CABINET_MAX = CABINET_ROUNDS * 1000;
// Date of Cabinet No. 1 — set by the owner before the first deploy.
const CABINET_START = "2026-12-16";
const CABINET_PREFIX = "firstdle.cabinet.";
const CABINET_ANCHOR_GAP = 15;
const CABINET_TIERS = [
  { id: "masterpiece", name: "Masterpiece", max: 1 },
  { id: "gallery", name: "Same Gallery", max: 4 },
  { id: "wing", name: "Same Wing", max: 10 },
  { id: "giftshop", name: "Gift Shop", max: 30 },
  { id: "storage", name: "Lost in Storage", max: Infinity }
];
const CABINET_RANKS = [
  { name: "Visitor", below: 1500 },
  { name: "Docent", below: 3000 },
  { name: "Curator", below: 4500 },
  { name: "Keeper", below: 6000 },
  { name: "Director", below: Infinity }
];
// Other names for the sourced exhibits ("|"-separated).
const CABINET_BANK_ALIASES = {
  "Fax Machine": "fax", "Mobile Phone": "cell phone|cellphone|cellular phone|mobile", "Automobile": "car|motor car|motorcar",
  "Airplane": "aeroplane|plane|aircraft", "Steam Locomotive": "train|locomotive|railway|steam train", "Light Bulb": "lightbulb|incandescent light bulb|electric light",
  "Television": "tv|telly", "Electric Battery": "battery|voltaic pile", "Electric Generator": "dynamo|generator",
  "Internet (ARPANET)": "internet|arpanet", "World Wide Web": "www|the web|web", "Electronic Computer (ENIAC)": "eniac|computer|electronic computer",
  "Personal Computer": "pc|home computer", "Integrated Circuit": "microchip|chip|silicon chip", "Liquid-Fuel Rocket": "rocket",
  "Artificial Satellite": "satellite|sputnik", "Vaccination": "vaccine|smallpox vaccine", "Photography": "camera|photograph|photo",
  "Matches": "match|friction match", "Printing Press": "printing|gutenberg press", "Compound Microscope": "microscope",
  "Magnetic Compass": "compass", "Eyeglasses": "glasses|spectacles", "Pendulum Clock": "pendulum",
  "Video Cassette Recorder": "vcr|video recorder", "Audio Cassette": "cassette|cassette tape|tape cassette", "Compact Disc": "cd",
  "Microwave Oven": "microwave", "Air Conditioning": "air conditioner|aircon", "Vacuum Cleaner": "hoover|vacuum",
  "Zipper": "zip|zip fastener", "Velcro": "hook and loop", "Post-it Note": "sticky note|post it|postit",
  "Google Search": "google|search engine", "Web Browser": "browser", "Video Game Console": "games console|game console|console",
  "Steamboat": "steamship|paddle steamer|steam ship", "Hot Air Balloon": "balloon", "Movie Camera": "film camera|cinema|movies",
  "Radio": "wireless", "Telephone": "phone", "Wi-Fi": "wifi|wireless internet", "Band-Aid": "plaster|sticking plaster|adhesive bandage",
  "Penicillin": "antibiotic|antibiotics", "MRI Scanner": "mri", "Hubble Space Telescope": "hubble", "Large Hadron Collider": "lhc",
  "CRISPR Gene Editing": "crispr|gene editing", "mRNA Vaccine": "mrna|covid vaccine|mrna vaccines", "Optical Fibre": "optical fiber|fibre optics|fiber optics|fiber optic cable",
  "LED": "light-emitting diode|light emitting diode", "Dynamic RAM": "dram|ram|memory chip", "Lithium-Ion Battery": "lithium battery|li-ion|lithium ion",
  "3D Printing": "3d printer", "Reusable Rocket": "falcon 9", "GPS": "sat nav|satnav|global positioning system",
  "Barcode": "bar code", "Spreadsheet": "visicalc", "Email": "e-mail", "Instant Camera": "polaroid|polaroid camera",
  "Jet Engine": "jet|turbojet", "Traffic Light": "traffic lights|stop light|traffic signal", "ATM": "cash machine|cashpoint|cash point",
  "Elevator": "lift", "Diesel Engine": "diesel", "Internal Combustion Engine": "combustion engine|petrol engine|gasoline engine",
  "Pasteurization": "pasteurisation", "Vulcanised Rubber": "vulcanized rubber|rubber", "Dialysis Machine": "dialysis|kidney dialysis",
  "Hypodermic Syringe": "syringe|hypodermic needle|needle", "Marine Chronometer": "chronometer", "Tin Can": "can|canned food|canning",
  "Safety Lamp": "davy lamp|miners lamp", "Nuclear Reactor": "atomic reactor", "Electron Microscope": "", "Solar Cell": "solar panel|photovoltaic cell",
  "Submarine": "", "Space Shuttle": "", "Telescope": "", "Electromagnet": "magnet", "Sonar": "", "Tank": "", "Escalator": "moving stairs"
};
// More dated inventions players may type: [name, year, other names],
// oldest first; negative = BC. Each year is sourced (inc-086): article
// and Wikidata item in scripts/cabinet-sources.json, matched entry for
// entry by scripts/check_cabinet_sources.js. Change both together.
const CABINET_EXTRA = [
  ["Dice", -10000, "die"], ["Brick", -7500, "bricks|mud brick"], ["Skis", -6000, "ski|skiing"], ["Wine", -6000, ""], ["Glass", -3600, ""],
  ["Potter's Wheel", -3500, "pottery wheel"], ["Wheel", -3500, ""], ["Bronze", -3300, "bronze age"], ["Writing", -3200, "cuneiform|script"], ["Harp", -3000, ""],
  ["Soap", -2800, ""], ["Abacus", -2700, ""], ["Lyre", -2700, ""], ["Umbrella", -2450, "parasol|brolly"], ["Dictionary", -2300, ""], ["Chariot", -2000, ""],
  ["Alphabet", -1850, "proto-sinaitic script"], ["Sundial", -1500, "sun dial"], ["Chopsticks", -1200, ""], ["Coin", -600, "coins|money|coinage"],
  ["Go", -548, "go board game|weiqi|baduk"], ["Kite", -450, "kites"], ["Catapult", -399, ""], ["Archimedes' Screw", -250, "screw pump"], ["Chain Mail", -250, "chainmail"],
  ["Pipe Organ", -250, "organ|church organ|water organ"], ["Watermill", -240, "water wheel|waterwheel|water mill"], ["Lottery", -205, ""], ["Astrolabe", -150, ""],
  ["Roman Concrete", -150, ""], ["Antikythera Mechanism", -100, "antikythera"], ["Aeolipile", 50, "hero's engine"], ["Wheelbarrow", 100, ""],
  ["Seismometer", 132, "seismoscope"], ["Stirrup", 322, "stirrups"], ["Chess", 600, ""], ["Woodblock Printing", 650, "block printing"], ["Greek Fire", 672, ""],
  ["Windmill", 850, ""], ["Horseshoe", 900, ""], ["Fire Lance", 950, ""], ["Canal Lock", 984, "lock gate|pound lock"],
  ["Paper Money", 1024, "banknote|banknotes|bank note|paper currency|jiaozi"], ["Movable Type", 1040, "moveable type"], ["University", 1088, ""], ["Trebuchet", 1150, ""],
  ["Land Mine", 1277, "landmine|mine"], ["Mechanical Clock", 1300, "clock"], ["Cannon", 1326, ""], ["Hourglass", 1338, "egg timer|sand timer|sandglass"],
  ["Insurance", 1347, "insurance contract"], ["Harpsichord", 1390, ""], ["Tarot", 1440, "tarot cards"], ["Rain Gauge", 1441, ""], ["Anemometer", 1450, ""],
  ["Coffee", 1450, ""], ["Trombone", 1450, "sackbut"], ["Golf", 1457, ""], ["Globe", 1492, "erdapfel"], ["Double-Entry Bookkeeping", 1494, "accounting|bookkeeping"],
  ["Rifle", 1498, "rifling"], ["Cello", 1500, "violoncello"], ["Watch", 1505, "pocket watch"], ["Etching", 1515, ""], ["Violin", 1530, ""], ["Diving Bell", 1535, ""],
  ["Pencil", 1565, "graphite pencil|pencils"], ["Mercator Projection", 1569, "mercator map"], ["Atlas", 1570, ""], ["Gregorian Calendar", 1582, "calendar"],
  ["Stocking Frame", 1589, "knitting machine"], ["Thermoscope", 1593, ""], ["Flush Toilet", 1596, "toilet|water closet|loo"], ["Cricket", 1597, ""], ["Opera", 1598, ""],
  ["Stock Exchange", 1602, "stock market"], ["Newspaper", 1605, "newspapers"], ["Bagel", 1610, ""], ["Flintlock", 1610, ""], ["Logarithms", 1614, "logarithm|log tables"],
  ["Napier's Bones", 1617, ""], ["Slide Rule", 1622, ""], ["Vernier Scale", 1631, "vernier calipers|vernier"], ["Backgammon", 1646, ""],
  ["Vacuum Pump", 1650, "air pump|von guericke"], ["Wheelchair", 1655, ""], ["Magic Lantern", 1659, ""], ["Spirit Level", 1661, "bubble level"],
  ["Magazine", 1663, "magazines"], ["Reflecting Telescope", 1668, "newtonian telescope"], ["Universal Joint", 1676, ""], ["Museum", 1677, "ashmolean museum"],
  ["Calculus", 1684, ""], ["Savery Steam Pump", 1698, "savery engine|steam pump"], ["Clarinet", 1700, ""], ["Seed Drill", 1701, ""],
  ["Eau de Cologne", 1709, "cologne|aftershave"], ["Tuning Fork", 1711, ""], ["Diving Suit", 1715, ""], ["Fahrenheit Scale", 1724, "fahrenheit"],
  ["Stereotype Printing", 1725, ""], ["Octant", 1731, ""], ["Flying Shuttle", 1733, ""], ["Pushchair", 1733, "pram|stroller|buggy|baby carriage"],
  ["Department Store", 1734, ""], ["Celsius Scale", 1742, "celsius|centigrade"], ["Leyden Jar", 1745, "capacitor"], ["Hygrometer", 1755, ""], ["Guinness", 1759, "stout"],
  ["Jigsaw Puzzle", 1760, "jigsaw"], ["Roller Skates", 1760, "roller skate|rollerskates"], ["Restaurant", 1765, ""],
  ["Carbonated Water", 1767, "soda water|fizzy water|sparkling water|soda"], ["Shower", 1767, ""], ["Circus", 1768, ""], ["Steam Carriage", 1769, "steam car|cugnot"],
  ["Water Frame", 1769, ""], ["Dentures", 1770, "false teeth"], ["Eraser", 1770, "rubber eraser"], ["Traveller's Cheque", 1772, "travelers check|travellers cheques"],
  ["Circular Saw", 1777, ""], ["Argand Lamp", 1780, "oil lamp"], ["Pedometer", 1780, "step counter"], ["Toothbrush", 1780, ""], ["Bifocals", 1784, "bifocal glasses"],
  ["Puddling Process", 1784, "puddling|wrought iron"], ["Shrapnel Shell", 1784, "shrapnel"], ["Threshing Machine", 1786, "thresher"], ["Lifeboat", 1790, ""],
  ["Gas Turbine", 1791, ""], ["Absinthe", 1792, ""], ["Guillotine", 1792, ""], ["Optical Telegraph", 1792, "semaphore|semaphore telegraph|chappe telegraph"],
  ["Ambulance", 1793, "flying ambulance"], ["Ball Bearing", 1794, "ball bearings"], ["Corkscrew", 1795, ""], ["Hydraulic Press", 1795, ""], ["Lithography", 1796, ""],
  ["Blowtorch", 1797, "blow torch"], ["Paper Machine", 1799, "fourdrinier machine"], ["Screw-Cutting Lathe", 1800, "lathe"], ["Blackboard", 1801, "chalkboard"],
  ["Suspension Bridge", 1801, ""], ["Arc Lamp", 1802, "arc light"], ["Icebox", 1802, "ice box"], ["Jacquard Loom", 1804, "punched card|punch card"], ["Morphine", 1804, ""],
  ["Carbon Paper", 1806, ""], ["Mayonnaise", 1806, "mayo"], ["Tachometer", 1810, "rev counter"], ["Tomato Ketchup", 1812, "ketchup"], ["Metronome", 1815, ""],
  ["Fire Extinguisher", 1816, ""], ["Kaleidoscope", 1816, ""], ["Stirling Engine", 1816, ""], ["Cardboard Box", 1817, "cardboard"],
  ["Blood Transfusion", 1818, "transfusion"], ["Treadmill", 1818, ""], ["Tunnelling Shield", 1818, "tunneling shield"], ["Percolator", 1819, "coffee percolator"],
  ["Siren", 1819, ""], ["Galvanometer", 1820, ""], ["Macadam", 1820, "macadam road|tarmac road"], ["Electric Motor", 1821, "motor"], ["Harmonica", 1821, "mouth organ"],
  ["Thermocouple", 1821, ""], ["Difference Engine", 1822, "babbage"], ["Fresnel Lens", 1822, "lighthouse lens"], ["Mechanical Pencil", 1822, "propelling pencil"],
  ["Mustard Gas", 1822, ""], ["Bus", 1823, "omnibus|buses"], ["Lighter", 1823, "cigarette lighter|dobereiners lamp"], ["Portland Cement", 1824, "cement"],
  ["Raincoat", 1824, "macintosh coat|mac coat|mackintosh|waterproof coat"], ["Sushi", 1824, "nigiri"], ["Water Turbine", 1826, ""],
  ["Differential Gear", 1827, "differential"], ["Hot Blast Furnace", 1828, "hot blast"], ["Pencil Sharpener", 1828, ""], ["Zoo", 1828, "london zoo|zoological garden"],
  ["Accordion", 1829, ""], ["Concertina", 1829, ""], ["Corrugated Iron", 1829, "corrugated steel"], ["Doorbell", 1831, "electric doorbell|electric bell"],
  ["Phenakistiscope", 1832, "phenakistoscope"], ["Refrigerator", 1834, "fridge|refrigeration"], ["Zoetrope", 1834, ""], ["Combine Harvester", 1835, "combine"],
  ["Mirror", 1835, "silvered mirror|looking glass"], ["Relay", 1835, "electrical relay"], ["Tuba", 1835, ""], ["Daniell Cell", 1836, ""],
  ["Gas Stove", 1836, "gas cooker|gas oven|gas hob"], ["Screw Propeller", 1836, "propeller|ship propeller|propellor"], ["Analytical Engine", 1837, ""],
  ["Custard Powder", 1837, "custard"], ["Galvanised Steel", 1837, "galvanizing|galvanized steel"], ["Morse Code", 1837, "morse"], ["Pitman Shorthand", 1837, "shorthand"],
  ["Steel Plough", 1837, "john deere plow"], ["Worcestershire Sauce", 1837, "worcester sauce|lea and perrins"], ["Stereoscope", 1838, "3d viewer"],
  ["Babbitt Metal", 1839, ""], ["Croissant", 1839, ""], ["Daguerreotype", 1839, ""], ["Digestive Biscuit", 1839, "biscuit"], ["Microfilm", 1839, "microfiche"],
  ["Steam Hammer", 1839, ""], ["Steam Shovel", 1839, "excavator|digger"], ["Electroplating", 1840, "silver plating"], ["Postage Stamp", 1840, "stamp|penny black"],
  ["Whisk", 1840, "egg beater|rotary egg beater"], ["Paint Tube", 1841, ""], ["Adjustable Spanner", 1842, "spanner|wrench|adjustable wrench|monkey wrench"],
  ["Cyanotype", 1842, "blueprint"], ["Grain Elevator", 1842, ""], ["Superphosphate", 1842, ""], ["Baking Powder", 1843, ""], ["Christmas Card", 1843, "greeting card"],
  ["Ice Cream Maker", 1843, "ice cream machine"], ["Rotary Printing Press", 1843, "rotary press"], ["Baseball", 1845, ""], ["Envelope", 1845, ""],
  ["Rubber Band", 1845, "elastic band"], ["Rugby", 1845, "rugby union"], ["Anaesthesia", 1846, "anesthesia|anaesthetic|anesthetic|ether anaesthesia"],
  ["Guncotton", 1846, "nitrocellulose"], ["Kerosene", 1846, "paraffin"], ["Khaki", 1846, ""], ["Oil Well", 1846, "oil drilling|drilled oil well"],
  ["Saxophone", 1846, "sax"], ["Spirometer", 1846, ""], ["Chloroform Anaesthetic", 1847, "chloroform"], ["Chocolate Bar", 1847, "chocolate|bar of chocolate"],
  ["Christmas Cracker", 1847, "cracker"], ["Nitroglycerin", 1847, "nitroglycerine"], ["Ring Doughnut", 1847, "donut|doughnut"],
  ["Pneumatic Drill", 1848, "jackhammer|pneumatic hammer"], ["Ophthalmoscope", 1851, ""], ["Plaster Cast", 1851, "cast|plaster of paris cast"],
  ["Airship", 1852, "dirigible|blimp"], ["Gyroscope", 1852, ""], ["Paper Bag", 1852, ""], ["Rubber Boots", 1852, "wellies|wellington boots|wellington boot"],
  ["Clothes Peg", 1853, "clothespin"], ["Glider", 1853, "hang glider"], ["Kerosene Lamp", 1853, "paraffin lamp"], ["Potato Chips", 1853, "crisps|potato crisps|chips"],
  ["Laryngoscope", 1854, ""], ["Life Jacket", 1854, "life vest|buoyancy aid"], ["Periscope", 1854, ""], ["Pump-Action Shotgun", 1854, "pump action"],
  ["Central Heating Radiator", 1855, "central heating|radiator"], ["Cocaine", 1855, ""], ["Rubber Condom", 1855, "condom|condoms"], ["Condensed Milk", 1856, ""],
  ["Synthetic Dye", 1856, "mauveine|mauve"], ["Geissler Tube", 1857, ""], ["Phonautograph", 1857, ""], ["Toilet Paper", 1857, "toilet roll|loo roll"],
  ["Can Opener", 1858, "tin opener"], ["Mason Jar", 1858, "jam jar"], ["Tonic Water", 1858, ""], ["Transatlantic Telegraph Cable", 1858, "undersea cable|atlantic cable"],
  ["Ironclad Warship", 1859, "ironclad|warship"], ["Lead-Acid Battery", 1859, "car battery|rechargeable battery"], ["Fish and Chips", 1860, ""], ["Linoleum", 1860, "lino"],
  ["Repeating Rifle", 1860, "henry rifle|winchester rifle"], ["Colour Photography", 1861, "colour photograph|color photography"],
  ["Pin Tumbler Lock", 1861, "yale lock|cylinder lock|lock"], ["Weather Forecast", 1861, "weather forecasting"], ["Funicular", 1862, ""],
  ["Machine Gun", 1862, "gatling gun"], ["Plastic", 1862, "parkesine"], ["Snellen Chart", 1862, "eye chart|eye test"], ["Breakfast Cereal", 1863, "granola|cereal"],
  ["Football", 1863, "soccer|association football"], ["Sewing Pattern", 1863, ""], ["Underground Railway", 1863, "subway|metro|underground|tube"],
  ["Electrical Fuse", 1864, "electric fuse|fuse"], ["Icebreaker", 1864, ""], ["Baby Formula", 1865, "infant formula"], ["Open-Hearth Furnace", 1865, ""],
  ["Pullman Sleeping Car", 1865, "sleeping car|sleeper train"], ["Clinical Thermometer", 1866, "medical thermometer"], ["Semaphore Flags", 1866, "flag semaphore"],
  ["Torpedo", 1866, "whitehead torpedo"], ["Antiseptic Surgery", 1867, "antiseptic|antiseptics"], ["Hot Dog", 1867, "hotdog"], ["Paper Clip", 1867, "paperclip"],
  ["Queensberry Rules", 1867, "boxing"], ["Reinforced Concrete", 1867, "concrete"], ["Stock Ticker", 1867, "ticker tape"], ["Paternoster", 1868, ""],
  ["Tabasco Sauce", 1868, "tabasco|hot sauce"], ["Tape Measure", 1868, ""], ["Air Brake", 1869, "air brakes|westinghouse brake"], ["Margarine", 1869, ""],
  ["Periodic Table", 1869, ""], ["Postcard", 1869, ""], ["Rickshaw", 1869, ""], ["Lipstick", 1870, "lipstick tube"], ["Chewing Gum", 1871, "gum"],
  ["Penny-Farthing", 1871, "high wheel bicycle"], ["Wind Tunnel", 1871, ""], ["Cream Cheese", 1872, "philadelphia"], ["Rowing Machine", 1872, "indoor rower"],
  ["Vaseline", 1872, "petroleum jelly"], ["Badminton", 1873, ""], ["Cable Car", 1873, "cable cars"], ["Heineken", 1873, ""], ["Lawn Tennis", 1873, "tennis"],
  ["QWERTY Keyboard", 1873, "qwerty|keyboard"], ["DDT", 1874, ""], ["Fire Sprinkler", 1874, "sprinkler system|sprinkler"], ["Baseball Glove", 1875, ""],
  ["Electric Dental Drill", 1875, "dental drill|dentist drill"], ["Ice Hockey", 1875, "hockey"], ["Milk Chocolate", 1875, ""], ["Snooker", 1875, ""],
  ["Budweiser", 1876, ""], ["Carpet Sweeper", 1876, ""], ["Dewey Decimal System", 1876, "dewey decimal"], ["Four-Stroke Engine", 1876, "otto engine"],
  ["Mimeograph", 1876, ""], ["Root Beer", 1876, ""], ["Microphone", 1877, "mic"], ["Praxinoscope", 1877, ""],
  ["Hydroelectric Power", 1878, "hydroelectricity|hydro power|hydroelectric dam"], ["Pelton Wheel", 1878, ""], ["Telephone Exchange", 1878, "switchboard"],
  ["Autoclave", 1879, "steriliser|sterilizer"], ["Cash Register", 1879, "till"], ["Electric Train", 1879, ""], ["Saccharin", 1879, "artificial sweetener|sweetener"],
  ["Bicycle Chain", 1880, "roller chain"], ["Cigarette Machine", 1880, "cigarette|cigarettes"], ["Lip Balm", 1880, "chapstick"], ["Mixer Tap", 1880, "tap|faucet"],
  ["Photophone", 1880, ""], ["Seismograph", 1880, ""], ["Ukulele", 1880, ""], ["Electric Tram", 1881, "tram|streetcar|trolleybus|trolley car"], ["Gas Mantle", 1881, ""],
  ["Metal Detector", 1881, ""], ["Overlocker", 1881, ""], ["Welding", 1881, "arc welding"], ["Dental Floss", 1882, "floss"], ["Electric Fan", 1882, "fan"],
  ["Electric Iron", 1882, "iron|clothes iron"], ["Fairy Lights", 1882, "christmas lights|christmas tree lights"], ["Judo", 1882, ""],
  ["Power Station", 1882, "power plant"], ["Referee's Whistle", 1883, "referee whistle|police whistle|whistle"], ["Reversi", 1883, "othello"], ["Thermostat", 1883, ""],
  ["Vending Machine", 1883, "slot dispenser"], ["Espresso Machine", 1884, "coffee machine|espresso"], ["Fountain Pen", 1884, ""], ["Light Switch", 1884, "switch"],
  ["Maxim Gun", 1884, ""], ["Peanut Butter", 1884, ""], ["Rayon", 1884, "artificial silk"], ["Roller Coaster", 1884, "rollercoaster"],
  ["Single-Lens Reflex Camera", 1884, "slr camera|slr"], ["Smokeless Powder", 1884, "cordite"], ["Time Zones", 1884, "time zone|greenwich mean time"],
  ["Caravan", 1885, "campervan"], ["Dr Pepper", 1885, ""], ["Motorcycle", 1885, "motorbike"], ["Photographic Film", 1885, "film|camera film|celluloid film"],
  ["Popcorn Machine", 1885, "popcorn maker"], ["Rabies Vaccine", 1885, ""], ["Safety Bicycle", 1885, ""], ["Skyscraper", 1885, ""], ["Transformer", 1885, ""],
  ["Aluminium Smelting", 1886, "aluminium|aluminum|hall-heroult process"], ["Celesta", 1886, ""], ["Coca-Cola", 1886, "coke|cola"],
  ["Dry Cell Battery", 1886, "dry cell|dry battery|zinc-carbon battery"], ["Hole Punch", 1886, ""], ["Linotype Machine", 1886, "linotype"], ["Ring Binder", 1886, "binder"],
  ["Tuxedo", 1886, "dinner jacket"], ["Comptometer", 1887, "adding machine"], ["Esperanto", 1887, ""], ["Gramophone", 1887, "record player|turntable"],
  ["Petri Dish", 1887, ""], ["Wind Turbine", 1887, "wind power"], ["Contact Lens", 1888, "contact lenses|contacts"], ["Coupon", 1888, "voucher"],
  ["Deodorant", 1888, "antiperspirant"], ["Drinking Straw", 1888, "straw|paper straw"], ["Driving Licence", 1888, "drivers license|driving license"],
  ["Electric Car", 1888, "electric vehicle|ev"], ["International Phonetic Alphabet", 1888, "phonetic alphabet"], ["Kodak Camera", 1888, "kodak|box camera|roll film"],
  ["Pneumatic Tyre", 1888, "pneumatic tire|tyre|tire|tires|tyres"], ["Revolving Door", 1888, ""], ["Sanitary Pad", 1888, "sanitary towel|menstrual pad"],
  ["Electric Drill", 1889, "drill|power drill"], ["Gramophone Record", 1889, "vinyl|vinyl record|lp record|record"], ["Jukebox", 1889, "juke box"],
  ["Payphone", 1889, "pay phone|phone box|telephone box"], ["Pizza Margherita", 1889, "pizza|margherita"], ["Diphtheria Antitoxin", 1890, "antitoxin"],
  ["Electric Chair", 1890, ""], ["Plasterboard", 1890, "drywall"], ["Basketball", 1891, ""], ["Electric Kettle", 1891, "kettle"], ["Kinetoscope", 1891, ""],
  ["Swiss Army Knife", 1891, "penknife|multi-tool"], ["Tattoo Machine", 1891, "tattoo gun"], ["Taxi Meter", 1891, "taximeter|taxi"], ["Tesla Coil", 1891, ""],
  ["Toy Train", 1891, "model railway|train set"], ["Tyre Valve", 1891, "schrader valve"], ["Camping Stove", 1892, "primus stove"],
  ["Clothes Dryer", 1892, "tumble dryer|tumble drier|dryer"], ["Crown Cork", 1892, "bottle cap|bottle top"],
  ["Electric Oven", 1892, "electric cooker|electric stove|oven|cooker"], ["Fingerprinting", 1892, "fingerprint|fingerprints"], ["Ice Cream Sundae", 1892, "sundae"],
  ["Ironing Board", 1892, ""], ["Rotary Dial", 1892, "rotary phone|dial telephone"], ["Semi-Automatic Pistol", 1892, ""], ["Thermos", 1892, "vacuum flask|flask"],
  ["Tractor", 1892, ""], ["Viscose", 1892, ""], ["Voting Machine", 1892, ""], ["Bulletproof Vest", 1893, "bulletproof jacket|bullet proof vest"],
  ["Carburettor", 1893, "carburetor"], ["Ferris Wheel", 1893, "big wheel"], ["Methamphetamine", 1893, ""], ["Number Plate", 1893, "license plate|licence plate"],
  ["Pepsi", 1893, "pepsi-cola"], ["Toaster", 1893, "electric toaster"], ["Cornflakes", 1894, "corn flakes|kellogg's corn flakes"], ["Mousetrap", 1894, "mouse trap"],
  ["Surgical Gloves", 1894, "rubber gloves"], ["Electric Bicycle", 1895, "e-bike|ebike"], ["Electric Hearing Aid", 1895, "hearing aids|hearing aid"],
  ["Film Projector", 1895, "projector|cinematographe"], ["Heinz Baked Beans", 1895, "baked beans|heinz beans"], ["Slot Machine", 1895, "fruit machine|one armed bandit"],
  ["Volleyball", 1895, ""], ["X-ray Imaging", 1895, "x-ray|x-rays|xray"], ["Ludo", 1896, ""], ["Pianola", 1896, "player piano"],
  ["Radiotherapy", 1896, "radiation therapy"], ["Sphygmomanometer", 1896, "blood pressure cuff|blood pressure monitor"], ["Weather Balloon", 1896, ""],
  ["Cathode Ray Tube", 1897, "crt|oscilloscope"], ["Condensed Soup", 1897, "campbells soup|can of soup|canned soup|tinned soup"],
  ["Cotton Candy", 1897, "candy floss|candyfloss"], ["Jell-O", 1897, "jello|jelly"], ["Heroin", 1898, ""], ["Magnetic Recording", 1898, "telegraphone|wire recorder"],
  ["Radio Control", 1898, "rc car|remote control boat"], ["Flashlight", 1899, "torch|electric torch"], ["Golf Tee", 1899, "tee"],
  ["Nickel-Cadmium Battery", 1899, "nicad battery"], ["Brownie Camera", 1900, "kodak brownie"], ["Cruise Ship", 1900, ""], ["Hamburger", 1900, "burger|cheeseburger"],
  ["Hershey Bar", 1900, ""], ["Pacifier", 1900, "dummy|baby dummy"], ["Flamethrower", 1901, "flame thrower"], ["Instant Coffee", 1901, "nescafe"], ["Irn-Bru", 1901, ""],
  ["Laparoscopy", 1901, "keyhole surgery"], ["Meccano", 1901, "erector set"], ["Monorail", 1901, ""], ["Parking Garage", 1901, "multi-storey car park"],
  ["Safety Razor", 1901, "razor|gillette"], ["Barbiturate", 1902, "barbital|sleeping pill"], ["Disc Brake", 1902, "disk brake|brakes"], ["Marmite", 1902, ""],
  ["Spark Plug", 1902, "sparkplug"], ["Speedometer", 1902, ""], ["Tarmac", 1902, "asphalt|tarmacadam"], ["Teddy Bear", 1902, ""],
  ["Clothes Hanger", 1903, "hanger|coat hanger"], ["Crayon", 1903, "crayons|crayola"], ["Decaffeinated Coffee", 1903, "decaf|decaf coffee"],
  ["Electrocardiograph", 1903, "ecg|ekg|electrocardiogram|heart monitor"], ["Laminated Glass", 1903, "safety glass|windscreen|windshield"],
  ["Windscreen Wiper", 1903, "windshield wiper|wipers"], ["Banana Split", 1904, ""],
  ["Continuous Track", 1904, "caterpillar track|caterpillar tracks|tractor tracks|tank tracks"], ["Ice Cream Cone", 1904, "ice cream"], ["Offset Printing", 1904, ""],
  ["Paper Plate", 1904, ""], ["Washing Machine", 1904, "washer"], ["Cadbury Dairy Milk", 1905, "dairy milk"], ["Chainsaw", 1905, "chain saw"],
  ["Corneal Transplant", 1905, ""], ["Ice Lolly", 1905, "popsicle|ice pop"], ["Novocaine", 1905, "procaine|local anaesthetic|local anesthetic"],
  ["Permanent Wave", 1905, "perm|hair perm"], ["Turbocharger", 1905, "turbo"], ["AM Radio Broadcast", 1906, "am radio"], ["HMS Dreadnought", 1906, "dreadnought"],
  ["Hydrofoil", 1906, ""], ["Triode", 1906, "audion"], ["Autochrome", 1907, ""], ["Hair Dye", 1907, ""], ["Paper Cup", 1907, "dixie cup"],
  ["Paper Towel", 1907, "kitchen roll|paper towels"], ["Animated Cartoon", 1908, "animation|cartoon|animated film"], ["Cellophane", 1908, ""],
  ["Coffee Filter", 1908, "filter coffee|melitta"], ["Electric Mixer", 1908, "food mixer|stand mixer|kitchenaid"], ["Ford Model T", 1908, "model t"],
  ["Gyrocompass", 1908, ""], ["Joystick", 1908, ""], ["Monosodium Glutamate", 1908, "msg"], ["Ski Lift", 1908, ""], ["Tea Bag", 1908, "teabag"], ["Toblerone", 1908, ""],
  ["Water Chlorination", 1908, ""], ["Haber Process", 1909, "ammonia synthesis|fertiliser|fertilizer"], ["Hair Straightener", 1909, "curling iron|hair iron"],
  ["IUD", 1909, "coil|intrauterine device"], ["Silencer", 1909, "suppressor"], ["Synthetic Rubber", 1909, ""], ["Allen Key", 1910, "hex key"],
  ["Aluminium Foil", 1910, "tin foil|tinfoil|aluminum foil"], ["Binder Clip", 1910, "bulldog clip"], ["Felt-Tip Pen", 1910, "marker pen|sharpie|felt tip|marker"],
  ["Headphones", 1910, "headphone|earphones"], ["Neon Sign", 1910, ""], ["Salvarsan", 1910, "arsphenamine|chemotherapy"], ["Seaplane", 1910, "floatplane"],
  ["Stock Cube", 1910, "oxo|oxo cube"], ["Teleprinter", 1910, "teletype|telex"], ["Airmail", 1911, "air mail"], ["Cloud Chamber", 1911, ""],
  ["Electric Starter", 1911, "starter motor|self starter"], ["Hair Dryer", 1911, "hairdryer|blow dryer"], ["Nivea", 1911, ""], ["Parachute Pack", 1911, ""],
  ["Wall Plug", 1911, "rawlplug"], ["Autopilot", 1912, "auto pilot"], ["Ecstasy", 1912, "mdma"], ["Formica", 1912, "formica laminate"],
  ["Life Savers", 1912, "polo mint|mints"], ["Oreo", 1912, ""], ["Vitamin", 1912, "vitamins"], ["Assembly Line", 1913, "moving assembly line|production line"],
  ["Car Alarm", 1913, ""], ["Crossword", 1913, "crossword puzzle"], ["Mammography", 1913, "mammogram"], ["Stainless Steel", 1913, ""], ["Bra", 1914, "brassiere"],
  ["Tear Gas", 1914, ""], ["Hand Grenade", 1915, "mills bomb"], ["Military Camouflage", 1915, "camouflage"], ["Milk Carton", 1915, "carton"],
  ["Motor Scooter", 1915, "autoped"], ["Pyrex", 1915, "borosilicate glass"], ["Condenser Microphone", 1916, ""],
  ["Daylight Saving Time", 1916, "summer time|clocks changing"], ["Depth Charge", 1916, ""], ["Lincoln Logs", 1916, ""],
  ["Supermarket", 1916, "piggly wiggly|self service supermarket"], ["Technicolor", 1916, ""], ["Tow Truck", 1916, "breakdown truck"],
  ["Trainers", 1916, "sneakers|keds|running shoes"], ["Converse All Star", 1917, "converse|chuck taylors"], ["Forklift", 1917, "forklift truck|fork lift"],
  ["Mascara", 1917, "maybelline"], ["Aircraft Carrier", 1918, ""], ["Enigma Machine", 1918, "enigma"], ["Mass Spectrometer", 1918, ""],
  ["Submachine Gun", 1918, "tommy gun|thompson"], ["Superheterodyne Receiver", 1918, "superhet"],
  ["Electric Wheelchair", 1919, "motorised wheelchair|motorized wheelchair"], ["Jungle Gym", 1920, "climbing frame|monkey bars"], ["Pogo Stick", 1920, ""],
  ["Robot", 1920, "robots"], ["Theremin", 1920, ""], ["Bumper Cars", 1921, "dodgems"], ["Crop Duster", 1921, "crop dusting"], ["Crystal Oscillator", 1921, ""],
  ["Eskimo Pie", 1921, "choc ice"], ["Hair Clippers", 1921, "hair clipper|clippers|beard trimmer"], ["Polygraph", 1921, "lie detector"], ["Pop-up Toaster", 1921, ""],
  ["Tuberculosis Vaccine", 1921, "bcg|bcg vaccine|tb vaccine"], ["3D Film", 1922, "3d movie|3d glasses"], ["Blender", 1922, "liquidiser|liquidizer"],
  ["Gummy Bears", 1922, "gummy bear|haribo"], ["Vegemite", 1922, ""], ["Water Skiing", 1922, "water skis|waterskiing"], ["Aerial Refuelling", 1923, ""],
  ["Autogyro", 1923, "gyrocopter"], ["Bulldozer", 1923, ""], ["Caesar Salad", 1924, ""], ["Circuit Breaker", 1924, ""],
  ["EEG", 1924, "electroencephalogram|electroencephalograph|brain scan"], ["Kleenex", 1924, "tissues|facial tissue|tissue"], ["Motorway", 1924, "freeway|highway|autobahn"],
  ["Corona Beer", 1925, "corona"], ["Leica Camera", 1925, "leica|35mm camera"], ["Loudspeaker", 1925, "speaker|speakers"], ["Masking Tape", 1925, ""], ["Motel", 1925, ""],
  ["Photo Booth", 1925, "photobooth"], ["Snowblower", 1925, "snow blower"], ["Ultracentrifuge", 1925, "centrifuge"], ["Garage Door Opener", 1926, ""],
  ["PVC", 1926, "vinyl plastic|polyvinyl chloride"], ["Power Steering", 1926, ""], ["Aerosol Spray", 1927, "aerosol|aerosol can"],
  ["Garbage Disposal", 1927, "waste disposal"], ["Liquid Shampoo", 1927, "shampoo"], ["Lucozade", 1927, ""], ["Negative Feedback Amplifier", 1927, ""], ["PEZ", 1927, ""],
  ["Quartz Clock", 1927, ""], ["Sound Film", 1927, "talkies|talking pictures|the jazz singer"], ["Brylcreem", 1928, "hair gel"], ["Bubble Gum", 1928, "bubblegum"],
  ["Freon", 1928, "cfc"], ["Iron Lung", 1928, ""], ["Magnetic Tape", 1928, "tape recorder|tape"], ["Ondes Martenot", 1928, ""],
  ["Peanut Butter Cup", 1928, "reeses|reeses peanut butter cups"], ["Prestressed Concrete", 1928, ""], ["Sliced Bread", 1928, "bread slicer"], ["Yo-Yo", 1928, "yoyo"],
  ["7 Up", 1929, "seven up|lemonade"], ["Bingo", 1929, ""], ["Flash Bulb", 1929, "flashbulb|camera flash"], ["Flight Simulator", 1929, "link trainer"],
  ["French Press", 1929, "cafetiere"], ["Sunglasses", 1929, "shades|ray-ban"], ["Bathysphere", 1930, ""], ["Car Radio", 1930, "car stereo"],
  ["Drum Machine", 1930, "rhythmicon"], ["Electric Razor", 1930, "electric shaver|shaver"], ["Neoprene", 1930, ""], ["Snickers", 1930, "marathon bar"],
  ["Sticky Tape", 1930, "sellotape|scotch tape|cellotape|adhesive tape"], ["Aerogel", 1931, ""], ["Battleship", 1931, "battleships"],
  ["Cyclotron", 1931, "particle accelerator"], ["Differential Analyser", 1931, "differential analyzer|analog computer"], ["Electric Guitar", 1931, ""],
  ["Pinball", 1931, "pinball machine"], ["Polystyrene", 1931, "styrofoam"], ["Stereo Sound", 1931, "stereo|stereophonic sound"], ["Tampon", 1931, "tampax"],
  ["Tube Map", 1931, "underground map"], ["Anglepoise Lamp", 1932, "desk lamp"], ["Mars Bar", 1932, "mars"], ["Mentos", 1932, ""], ["Zippo", 1932, "zippo lighter"],
  ["Comic Book", 1933, "comic|comics"], ["Drive-In Cinema", 1933, "drive-in|drive in movie"], ["Moka Pot", 1933, "bialetti"],
  ["Plexiglass", 1933, "perspex|acrylic|acrylic glass|plexiglas"], ["Polyethylene", 1933, "polythene"], ["Acrylic Paint", 1934, ""], ["Cat's Eye", 1934, "cats eyes"],
  ["Photomultiplier", 1934, ""], ["Canned Beer", 1935, "beer can|drinks can|soda can"], ["Hammond Organ", 1935, "electric organ"], ["Kit Kat", 1935, "kitkat"],
  ["Kodachrome", 1935, "colour film|color film"], ["Monopoly", 1935, ""], ["Paperback", 1935, "penguin books|paperback book"], ["Parking Meter", 1935, ""],
  ["Radar", 1935, ""], ["Richter Scale", 1935, ""], ["Sulfa Drug", 1935, "prontosil|sulfonamide"], ["Chair Lift", 1936, "chairlift"],
  ["Fibreglass", 1936, "fiberglass|glass fibre"], ["Phillips Screw", 1936, "phillips head|phillips head screwdriver|cross head screw"],
  ["Spitfire", 1936, "supermarine spitfire"], ["Trampoline", 1936, ""], ["Turing Machine", 1936, ""], ["999 Emergency Number", 1937, "999"], ["Baby Monitor", 1937, ""],
  ["Blood Bank", 1937, ""], ["Klystron", 1937, ""], ["Maltesers", 1937, ""], ["Radio Telescope", 1937, ""], ["Shopping Cart", 1937, "shopping trolley|trolley|cart"],
  ["Snowmobile", 1937, "ski-doo"], ["Spam", 1937, ""], ["Steelpan", 1937, "steel drum|steel drums"], ["Vocoder", 1937, ""], ["Walkie-Talkie", 1937, ""],
  ["Ballpoint Pen", 1938, "biro|ballpoint|pen"], ["Chocolate Chip Cookie", 1938, "cookie"], ["Electroconvulsive Therapy", 1938, "ect"],
  ["Fluorescent Lamp", 1938, "fluorescent light|strip light"], ["LSD", 1938, "acid"], ["Sarin", 1938, "nerve agent|nerve gas"], ["Scrabble", 1938, ""],
  ["Snorkel", 1938, ""], ["Teflon", 1938, "non-stick pan|nonstick"], ["Turboprop", 1938, ""], ["Volkswagen Beetle", 1938, "vw beetle|beetle"],
  ["Automatic Transmission", 1939, "automatic gearbox"], ["Night Vision", 1939, "night vision goggles"], ["View-Master", 1939, "viewmaster"],
  ["Cavity Magnetron", 1940, "magnetron"], ["Ejection Seat", 1940, "ejector seat"], ["Fanta", 1940, ""], ["Green Screen", 1940, "chroma key|blue screen"],
  ["Mountain Dew", 1940, ""], ["Paint Roller", 1940, ""], ["Cheerios", 1941, ""], ["Jeep", 1941, ""], ["M&M's", 1941, "smarties"], ["Polyester", 1941, ""],
  ["Z3 Computer", 1941, "z3|zuse"], ["Bazooka", 1942, "rocket launcher"], ["CCTV", 1942, "security camera|surveillance camera"], ["Duct Tape", 1942, "gaffer tape"],
  ["LORAN", 1942, ""], ["Napalm", 1942, ""], ["Superglue", 1942, "super glue"], ["Aqualung", 1943, "scuba|scuba gear"], ["Colossus Computer", 1943, "colossus"],
  ["Nachos", 1943, "nacho"], ["Silly Putty", 1943, ""], ["Streptomycin", 1943, ""], ["Traffic Cone", 1943, "road cone"],
  ["Ballistic Missile", 1944, "v2 rocket|v2|missile"], ["Cluedo", 1944, "clue"], ["Cruise Missile", 1944, "v1 flying bomb|v1|doodlebug"], ["Harvard Mark I", 1944, ""],
  ["Atomic Bomb", 1945, "atom bomb|nuclear bomb|nuclear weapon|a-bomb"], ["Fluoridated Water", 1945, "water fluoridation"], ["Slinky", 1945, ""], ["Bikini", 1946, ""],
  ["Jigsaw Power Tool", 1946, "jig saw"], ["Laundry Detergent", 1946, "washing powder|tide|detergent"], ["Mobile Telephone Service", 1946, "car phone|carphone"],
  ["Radial Tyre", 1946, "radial tire"], ["Radiocarbon Dating", 1946, "carbon dating"], ["Subbuteo", 1946, ""], ["Sunscreen", 1946, "sun cream|suncream|sun lotion"],
  ["Trackball", 1946, ""], ["Tupperware", 1946, ""], ["Vespa", 1946, "scooter|moped"], ["AK-47", 1947, "kalashnikov|ak47|assault rifle"], ["Defibrillator", 1947, ""],
  ["Drive-Through", 1947, "drive thru"], ["Holography", 1947, "hologram"], ["Hydraulic Fracturing", 1947, "fracking"], ["Plastic Bottle", 1947, ""],
  ["Radar Speed Gun", 1947, "speed gun"], ["Supersonic Aircraft", 1947, "bell x-1|sound barrier|supersonic jet"], ["Bathyscaphe", 1948, "trieste"],
  ["Cable Television", 1948, "cable tv"], ["Cheetos", 1948, "cheesy puffs|cheese puffs"], ["Curta", 1948, ""],
  ["Disposable Nappy", 1948, "disposable diaper|diaper|nappy|nappies|pampers"], ["Frisbee", 1948, "flying disc"], ["Hairspray", 1948, "hair spray"],
  ["Long-Playing Record", 1948, "lp"], ["Manchester Baby", 1948, "stored-program computer"], ["Candy Land", 1949, ""],
  ["Cling Film", 1949, "clingfilm|saran wrap|plastic wrap"], ["Intraocular Lens", 1949, "artificial lens"], ["Jet Airliner", 1949, "de havilland comet|passenger jet"],
  ["Pager", 1949, "beeper|bleeper"], ["Spray Paint", 1949, "spray can"], ["Telephone Answering Machine", 1949, "answering machine|answerphone"],
  ["Zamboni", 1949, "ice resurfacer"], ["Bic Cristal", 1950, "bic biro|bic pen|bic"], ["Bin Bag", 1950, "garbage bag|trash bag"], ["Magic 8 Ball", 1950, ""],
  ["Nail Gun", 1950, ""], ["Remote Control", 1950, "tv remote|remote"], ["Skateboard", 1950, "skateboarding"], ["Airbag", 1951, "air bag|air bags|airbags"],
  ["Electric Bass", 1951, "bass guitar|electric bass guitar"], ["Magnetic Core Memory", 1951, "core memory"], ["Paint by Numbers", 1951, "paint by number"],
  ["Tetra Pak", 1951, ""], ["UNIVAC", 1951, "univac i"], ["Zebra Crossing", 1951, "pedestrian crossing|crosswalk"], ["Apgar Score", 1952, ""], ["Bubble Chamber", 1952, ""],
  ["Compiler", 1952, "grace hopper"], ["Gibson Les Paul", 1952, "les paul"], ["Hydrogen Bomb", 1952, "h-bomb|thermonuclear weapon"], ["Mr. Potato Head", 1952, ""],
  ["Weber Grill", 1952, "barbecue grill|bbq|barbecue"], ["Wetsuit", 1952, "wet suit"], ["Colour Television", 1953, "color television|colour tv|color tv"],
  ["Heart-Lung Machine", 1953, "bypass machine"], ["Maser", 1953, ""], ["TV Dinner", 1953, "ready meal|frozen dinner"], ["Tetracycline", 1953, ""], ["WD-40", 1953, "wd40"],
  ["Automatic Door", 1954, "automatic doors|sliding doors"], ["Black Box", 1954, "flight recorder|black box recorder"], ["Breathalyser", 1954, "breathalyzer"],
  ["Electric Toothbrush", 1954, ""], ["Fender Stratocaster", 1954, "stratocaster|strat"], ["Kidney Transplant", 1954, "organ transplant"],
  ["Nuclear Power Station", 1954, "nuclear power plant|nuclear power"], ["Nuclear Submarine", 1954, "uss nautilus"],
  ["Synthetic Diamond", 1954, "lab-grown diamond|artificial diamond"], ["Transistor Radio", 1954, "portable radio"], ["Inhaler", 1955, "asthma inhaler"],
  ["Polio Vaccine", 1955, ""], ["Rice Cooker", 1955, ""], ["Tylenol", 1955, "paracetamol|calpol|acetaminophen"], ["Artificial Intelligence", 1956, "ai"],
  ["Correction Fluid", 1956, "tipp-ex|tippex|liquid paper|wite-out|whiteout"], ["Go-Kart", 1956, "kart"], ["Hard Disk Drive", 1956, "hard drive|hard disk|hdd"],
  ["Play-Doh", 1956, "playdoh|play dough|playdough"], ["Shipping Container", 1956, "container"], ["Shopping Mall", 1956, "mall|shopping centre"],
  ["Snooze Button", 1956, "snooze alarm"], ["Yahtzee", 1956, ""], ["Bubble Wrap", 1957, ""], ["Fortran", 1957, "programming language"], ["Helvetica", 1957, "font"],
  ["ICBM", 1957, "intercontinental ballistic missile"], ["Image Scanner", 1957, "scanner|flatbed scanner"], ["Risk", 1957, ""], ["Supercapacitor", 1957, ""],
  ["Thalidomide", 1957, ""], ["Wankel Engine", 1957, "rotary engine"], ["Cruise Control", 1958, ""], ["Hula Hoop", 1958, ""],
  ["Instant Noodles", 1958, "ramen|cup noodles|pot noodle"], ["Lego Brick", 1958, "lego"], ["Medical Ultrasound", 1958, "ultrasound|ultrasound scan"], ["Modem", 1958, ""],
  ["Spandex", 1958, "lycra|elastane"], ["Video Game", 1958, "tennis for two|computer game"], ["Barbie", 1959, "barbie doll"], ["COBOL", 1959, ""],
  ["Fake Tan", 1959, "self tanner"], ["Halogen Lamp", 1959, "halogen bulb"], ["Ion Thruster", 1959, "ion engine"], ["Light Dimmer", 1959, "dimmer|dimmer switch"],
  ["MOSFET", 1959, ""], ["Mini", 1959, "mini cooper"], ["Moon Probe (Luna 2)", 1959, "luna 2|moon probe"], ["Three-Point Seat Belt", 1959, "seat belt|seatbelt"],
  ["Tights", 1959, "pantyhose"], ["Xerox 914", 1959, "xerox"], ["CPR", 1960, "cardiopulmonary resuscitation"], ["Contraceptive Pill", 1960, "the pill|birth control pill"],
  ["Coronary Bypass", 1960, "heart bypass"], ["Dr. Martens", 1960, "doc martens"], ["Etch A Sketch", 1960, ""], ["Lisp", 1960, ""], ["The Game of Life", 1960, ""],
  ["Weather Satellite", 1960, "tiros-1"], ["Cochlear Implant", 1961, "bionic ear"], ["Crewed Spacecraft", 1961, "spaceship|spacecraft|vostok 1"],
  ["Electric Typewriter", 1961, "ibm selectric|golfball typewriter"], ["Ibuprofen", 1961, "nurofen|advil"], ["Robot Arm", 1961, "industrial robot|unimate|robotic arm"],
  ["Spacesuit", 1961, "space suit"], ["Sprite", 1961, ""], ["Breast Implant", 1962, "breast implants"], ["Child Car Seat", 1962, "baby seat"],
  ["Hip Replacement", 1962, "artificial hip"], ["Ring Pull", 1962, "pull tab"], ["Satellite Television", 1962, "satellite tv"], ["Spacewar!", 1962, ""],
  ["Telstar", 1962, "communications satellite"], ["ASCII", 1963, ""], ["Easy-Bake Oven", 1963, ""], ["Highlighter Pen", 1963, "highlighter"], ["Lava Lamp", 1963, ""],
  ["Liver Transplant", 1963, ""], ["Measles Vaccine", 1963, ""], ["Mellotron", 1963, ""], ["Private Jet", 1963, "learjet|business jet"],
  ["Push-Button Telephone", 1963, "touch-tone phone|push button phone"], ["Valium", 1963, "diazepam"], ["Zip Code", 1963, "zipcode"], ["BASIC", 1964, ""],
  ["Beta Blocker", 1964, "propranolol|beta blockers"], ["Buffalo Wings", 1964, "chicken wings|buffalo wing"],
  ["Bullet Train", 1964, "shinkansen|high-speed train|high speed rail"], ["Doritos", 1964, ""], ["Ford Mustang", 1964, "mustang"],
  ["GI Joe", 1964, "action man|action figure"], ["Geostationary Satellite", 1964, "syncom"], ["Hover Mower", 1964, "flymo"], ["Miniskirt", 1964, "mini skirt"],
  ["Nutella", 1964, ""], ["Plasma Screen", 1964, "plasma tv|plasma display"], ["Pop-Tarts", 1964, ""], ["Super Ball", 1964, "bouncy ball"],
  ["Supercomputer", 1964, "cdc 6600"], ["Synthesizer", 1964, "moog|synth"], ["Videophone", 1964, "picturephone|video phone"], ["Aspartame", 1965, ""],
  ["AstroTurf", 1965, "artificial grass|astro turf|fake grass"], ["Gatorade", 1965, "sports drink"], ["Hypertext", 1965, "hyperlink"], ["Operation", 1965, ""],
  ["Pickleball", 1965, ""], ["Plastic Bag", 1965, "carrier bag"], ["Smoke Detector", 1965, "smoke alarm"], ["Snowboard", 1965, "snowboarding"], ["Spirograph", 1965, ""],
  ["Super 8", 1965, "super 8 film"], ["Touchscreen", 1965, "touch screen"], ["Windsurfing", 1965, "windsurfer"], ["Boombox", 1966, "ghetto blaster|boom box"],
  ["Hand Sanitiser", 1966, "hand gel|hand sanitizer"], ["Twister", 1966, ""], ["Wah-Wah Pedal", 1966, "wah pedal"], ["Big Mac", 1967, ""],
  ["Harrier Jump Jet", 1967, "jump jet"], ["Heart Transplant", 1967, ""], ["Lite-Brite", 1967, ""], ["Saturn V", 1967, "moon rocket"], ["Stylophone", 1967, ""],
  ["Twix", 1967, ""], ["911 Emergency Number", 1968, "911"], ["Caller ID", 1968, ""], ["Dot Matrix Printer", 1968, ""], ["Hot Wheels", 1968, "toy car"],
  ["Jacuzzi", 1968, "hot tub"], ["LCD", 1968, "liquid crystal display|flat screen|lcd screen"], ["Pringles", 1968, ""], ["Space Hopper", 1968, ""],
  ["Tupolev Tu-144", 1968, ""], ["Virtual Reality Headset", 1968, "vr headset|vr|virtual reality"], ["Waterbed", 1968, "water bed"],
  ["Ziploc Bag", 1968, "ziploc|zip lock bag"], ["Boeing 747", 1969, "jumbo jet|747"], ["CCD Image Sensor", 1969, "ccd|image sensor"], ["Concorde", 1969, ""],
  ["Glue Stick", 1969, "pritt stick"], ["Gore-Tex", 1969, "goretex"], ["Lunar Module", 1969, "lunar lander|moon lander"], ["Nerf Ball", 1969, "nerf"],
  ["Quartz Watch", 1969, "quartz"], ["Rubella Vaccine", 1969, ""], ["Tic Tac", 1969, "tic tacs"], ["Tiramisu", 1969, ""], ["Unix", 1969, ""], ["Blu Tack", 1970, "blutack"],
  ["IMAX", 1970, ""], ["Pascal", 1970, ""], ["Pocket Calculator", 1970, "calculator"], ["Relational Database", 1970, "database"],
  ["CT Scanner", 1971, "ct scan|cat scan|ct"], ["Computer Virus", 1971, "creeper"], ["Floppy Disk", 1971, "floppy"], ["Karaoke Machine", 1971, "karaoke"],
  ["Laser Printer", 1971, ""], ["MMR Vaccine", 1971, "mmr"], ["Mastermind", 1971, ""], ["Microprocessor", 1971, "cpu|intel 4004"],
  ["Moon Rover", 1971, "lunar rover|moon buggy"], ["Pregnancy Test", 1971, ""], ["Space Station", 1971, "salyut"], ["Strimmer", 1971, "string trimmer|weed whacker"],
  ["Uno", 1971, ""], ["Boggle", 1972, ""], ["C Programming Language", 1972, "c language"], ["Digital Watch", 1972, "lcd watch"], ["Egg McMuffin", 1972, "mcmuffin"],
  ["Jet Ski", 1972, ""], ["Magnavox Odyssey", 1972, ""], ["Polaroid SX-70", 1972, ""], ["Pong", 1972, ""], ["Pulse Oximeter", 1972, ""],
  ["Scientific Calculator", 1972, "hp-35"], ["Silly String", 1972, ""], ["Catalytic Converter", 1973, ""], ["Ethernet", 1973, ""],
  ["Genetic Engineering", 1973, "gmo|recombinant dna|gene splicing"], ["Glow Stick", 1973, "glowstick|glow sticks"], ["Graphical User Interface", 1973, "gui"],
  ["RFID", 1973, ""], ["Skylab", 1973, ""], ["Altair 8800", 1974, ""], ["Baileys", 1974, "irish cream"], ["Connect Four", 1974, "connect 4"],
  ["Dungeons & Dragons", 1974, "d&d|dnd"], ["Glyphosate", 1974, "roundup|weedkiller"], ["PET Scan", 1974, "pet scanner|positron emission tomography"],
  ["Playmobil", 1974, ""], ["Router", 1974, "internet router|network router"], ["Rubik's Cube", 1974, "rubik cube"], ["SQL", 1974, ""], ["Skittles", 1974, ""],
  ["Smart Card", 1974, "chip and pin|chip card"], ["TCP/IP", 1974, ""], ["Taser", 1974, "stun gun"], ["Teletext", 1974, "ceefax"], ["Betamax", 1975, ""],
  ["Digital Camera", 1975, ""], ["Pet Rock", 1975, ""], ["Steadicam", 1975, ""], ["Sunbed", 1975, "tanning bed"], ["Apple I", 1976, ""],
  ["Digital Sampler", 1976, "sampler"], ["Insulin Pump", 1976, ""], ["Mars Lander (Viking 1)", 1976, "viking 1|mars lander"],
  ["Public-Key Cryptography", 1976, "encryption"], ["Sucralose", 1976, "splenda"], ["VHS", 1976, "video tape|videotape"], ["Apple II", 1977, ""],
  ["Atari 2600", 1977, "atari"], ["Balloon Angioplasty", 1977, "angioplasty"], ["Commodore PET", 1977, ""], ["RSA Encryption", 1977, "rsa"], ["Sports Bra", 1977, "jogbra"],
  ["Voyager Probe", 1977, "voyager|voyager 1"], ["Anti-Lock Brakes", 1978, "abs"], ["Cabbage Patch Kids", 1978, ""], ["Hungry Hippos", 1978, "hungry hungry hippos"],
  ["IVF", 1978, "in vitro fertilisation|in vitro fertilization|test tube baby"], ["LaserDisc", 1978, "laser disc"], ["Simon", 1978, "simon says"],
  ["Space Invaders", 1978, ""], ["Speak & Spell", 1978, ""], ["Synthetic Insulin", 1978, "human insulin"], ["TeX", 1978, "latex typesetting"], ["Top Trumps", 1978, ""],
  ["Asteroids", 1979, ""], ["Bungee Jumping", 1979, "bungee"], ["Fairlight CMI", 1979, ""], ["Ferrero Rocher", 1979, ""], ["Guess Who?", 1979, ""],
  ["Happy Meal", 1979, ""], ["Mountain Bike", 1979, ""], ["Polar Fleece", 1979, "fleece"], ["Sudoku", 1979, "su doku"], ["Voicemail", 1979, ""],
  ["Walkman", 1979, "sony walkman"], ["Defibrillator Implant", 1980, "implantable defibrillator"], ["MDF", 1980, ""], ["Minitel", 1980, ""], ["Pac-Man", 1980, "pacman"],
  ["TR-808", 1980, "roland tr-808"], ["Usenet", 1980, ""], ["Artificial Skin", 1981, ""], ["BBC Micro", 1981, ""], ["Care Bears", 1981, ""], ["DeLorean", 1981, ""],
  ["Donkey Kong", 1981, ""], ["Hepatitis B Vaccine", 1981, ""], ["IBM PC", 1981, "ibm personal computer"], ["Laptop", 1981, "portable computer|notebook computer"],
  ["MS-DOS", 1981, "dos"], ["Paintball", 1981, ""], ["Scanning Tunnelling Microscope", 1981, "scanning tunneling microscope|stm"],
  ["Stealth Aircraft", 1981, "stealth bomber|stealth plane"], ["TGV", 1981, ""], ["Trivial Pursuit", 1981, ""], ["Artificial Heart", 1982, "jarvik-7"],
  ["AutoCAD", 1982, "cad"], ["Commodore 64", 1982, "c64"], ["Diet Coke", 1982, ""], ["Emoticon", 1982, "smiley|smiley face"], ["My Little Pony", 1982, ""],
  ["Rollerblades", 1982, "inline skates|in-line skates|rollerblade"], ["ZX Spectrum", 1982, "sinclair spectrum|spectrum"], ["Camcorder", 1983, ""],
  ["Domain Name System", 1983, "dns"], ["Jenga", 1983, ""], ["Lotus 1-2-3", 1983, ""], ["MIDI", 1983, ""], ["Microsoft Word", 1983, "word processor|ms word|word"],
  ["Nintendo Entertainment System", 1983, "nes|nintendo|famicom"], ["PCR", 1983, "polymerase chain reaction|pcr test"], ["Selfie Stick", 1983, ""],
  ["Swatch", 1983, "swatch watch"], ["Warhammer", 1983, ""], ["DNA Fingerprinting", 1984, "dna profiling|genetic fingerprinting|dna test"], ["Flash Memory", 1984, ""],
  ["MATLAB", 1984, ""], ["Macintosh", 1984, "mac|apple mac"], ["Maglev Train", 1984, "maglev"], ["Nicotine Patch", 1984, ""],
  ["Sony Discman", 1984, "discman|portable cd player"], ["Transformers", 1984, ""], ["Amiga", 1985, "commodore amiga"], ["Atomic Force Microscope", 1985, ""],
  ["CD-ROM", 1985, ""], ["Graphing Calculator", 1985, "graphic calculator"], ["Microsoft Excel", 1985, "excel|ms excel"], ["Microsoft Windows", 1985, "windows"],
  ["Pictionary", 1985, ""], ["Quorn", 1985, ""], ["Super Mario Bros.", 1985, "super mario|mario"], ["Tetris", 1985, ""], ["Bubble Tea", 1986, "boba"],
  ["Disposable Camera", 1986, "single use camera"], ["Mir", 1986, "mir space station"], ["Nespresso", 1986, "coffee pod|coffee capsule"], ["Prozac", 1986, "fluoxetine"],
  ["Self-Checkout", 1986, ""], ["Stent", 1986, "coronary stent"], ["The Legend of Zelda", 1986, "zelda"], ["Adobe Illustrator", 1987, "illustrator"],
  ["Digital Audio Tape", 1987, "dat"], ["EpiPen", 1987, "epi pen"], ["GIF", 1987, ""], ["OLED", 1987, "oled tv"], ["Perl", 1987, ""],
  ["PowerPoint", 1987, "microsoft powerpoint"], ["Red Bull", 1987, "energy drink"], ["Statins", 1987, "statin|lovastatin"], ["VGA", 1987, ""],
  ["Computer Worm", 1988, "morris worm"], ["Sega Mega Drive", 1988, "sega genesis|mega drive|sega"], ["Botox", 1989, ""], ["Game Boy", 1989, "gameboy"],
  ["HDTV", 1989, "high-definition television|hd tv"], ["LASIK", 1989, "laser eye surgery"], ["Nerf Gun", 1989, ""], ["Polly Pocket", 1989, ""], ["SimCity", 1989, ""],
  ["Super Soaker", 1989, "water gun|water pistol"], ["Tilt-Rotor", 1989, "osprey"], ["Archie", 1990, ""], ["Game Gear", 1990, ""], ["Photoshop", 1990, "adobe photoshop"],
  ["Super Nintendo", 1990, "snes"], ["2G", 1991, "gsm"], ["Carbon Nanotube", 1991, "carbon nanotubes"], ["HTTP", 1991, ""], ["Linux", 1991, ""], ["Python", 1991, ""],
  ["SIM Card", 1991, "sim"], ["Solid-State Drive", 1991, "ssd"], ["Sonic the Hedgehog", 1991, "sonic"], ["Street Fighter II", 1991, "street fighter"],
  ["Unicode", 1991, ""], ["Visual Basic", 1991, ""], ["Webcam", 1991, "web camera|web cam"], ["JPEG", 1992, "jpg"], ["K'Nex", 1992, ""], ["MiniDisc", 1992, "mini disc"],
  ["Mortal Kombat", 1992, ""], ["Text Message", 1992, "sms|text|texting"], ["Apple Newton", 1993, "newton"], ["Beanie Babies", 1993, "beanie baby"],
  ["Blue LED", 1993, "white led"], ["Doom", 1993, ""], ["Dyson Vacuum", 1993, "dyson|bagless vacuum cleaner|cyclone vacuum"], ["FIFA", 1993, ""],
  ["Fidget Spinner", 1993, ""], ["HTML", 1993, ""], ["MP3", 1993, "mp3 player"], ["Magic: The Gathering", 1993, ""], ["PDF", 1993, ""], ["Amazon", 1994, "amazon.com"],
  ["GM Tomato", 1994, "flavr savr|gm food|gm crops"], ["Gift Card", 1994, ""], ["Memory Card", 1994, "compactflash"], ["Netscape Navigator", 1994, "netscape"],
  ["PlayStation", 1994, "playstation 1|ps1"], ["QR Code", 1994, "qr"], ["Smartphone", 1994, "ibm simon"], ["Yahoo!", 1994, ""], ["AltaVista", 1995, ""],
  ["Catan", 1995, "settlers of catan"], ["Computer-Animated Film", 1995, "toy story|cgi"], ["Craigslist", 1995, ""], ["Internet Explorer", 1995, ""], ["Java", 1995, ""],
  ["JavaScript", 1995, ""], ["MySQL", 1995, ""], ["Opera Browser", 1995, ""], ["PHP", 1995, ""], ["Predator Drone", 1995, "military drone"], ["Ruby", 1995, ""],
  ["Virtual Boy", 1995, ""], ["Wiki", 1995, "wikiwikiweb"], ["Windows 95", 1995, ""], ["Zip Drive", 1995, ""], ["eBay", 1995, ""], ["Ask Jeeves", 1996, "ask.com"],
  ["Dolly the Sheep", 1996, "cloning|cloned sheep|cloned mammal"], ["Hotmail", 1996, "webmail"], ["Nintendo 64", 1996, "n64"], ["PNG", 1996, ""], ["Pokémon", 1996, ""],
  ["Tamagotchi", 1996, ""], ["Tickle Me Elmo", 1996, ""], ["Tomb Raider", 1996, ""], ["USB", 1996, "universal serial bus"], ["Auto-Tune", 1997, "autotune"],
  ["Blog", 1997, "weblog"], ["CAPTCHA", 1997, ""], ["Contactless Payment", 1997, "contactless|contactless card"], ["Deep Blue", 1997, "chess computer"],
  ["E-Ink", 1997, "electronic paper|e-paper"], ["Grand Theft Auto", 1997, "gta"], ["Hybrid Car", 1997, "prius|toyota prius"], ["Netflix", 1997, ""],
  ["PalmPilot", 1997, "palm pilot|pda|palm"], ["Dreamcast", 1998, "sega dreamcast"], ["Furby", 1998, ""], ["Half-Life", 1998, ""],
  ["International Space Station", 1998, "iss"], ["PayPal", 1998, ""], ["Viagra", 1998, "sildenafil"], ["iMac", 1998, ""], ["Alibaba", 1999, ""], ["BlackBerry", 1999, ""],
  ["Emoji", 1999, "emojis"], ["Graphics Card", 1999, "gpu|graphics processing unit|geforce"], ["MSN Messenger", 1999, "msn"], ["Napster", 1999, "file sharing"],
  ["SD Card", 1999, "sd"], ["TiVo", 1999, "dvr|digital video recorder"], ["Camera Phone", 2000, "cameraphone"], ["Nokia 3310", 2000, "nokia"],
  ["PlayStation 2", 2000, "ps2"], ["Robotic Surgery", 2000, "da vinci robot|surgical robot"], ["The Sims", 2000, ""],
  ["USB Flash Drive", 2000, "usb stick|thumb drive|flash drive|memory stick"], ["3G", 2001, ""], ["BitTorrent", 2001, "torrents"], ["GameCube", 2001, "nintendo gamecube"],
  ["Google Earth", 2001, ""], ["Halo", 2001, ""], ["Segway", 2001, ""], ["Wikipedia", 2001, ""], ["Windows XP", 2001, ""], ["Xbox", 2001, ""], ["iPod", 2001, ""],
  ["Crocs", 2002, ""], ["HDMI", 2002, ""], ["NFC", 2002, "near-field communication"], ["Roomba", 2002, "robot vacuum|robot vacuum cleaner|robot hoover"],
  ["Tor Browser", 2002, "tor"], ["Call of Duty", 2003, ""], ["E-Cigarette", 2003, "electronic cigarette|ecig|vaping|vape"], ["LinkedIn", 2003, ""],
  ["Myspace", 2003, "my space"], ["Safari", 2003, ""], ["Skype", 2003, ""], ["Steam", 2003, ""], ["WordPress", 2003, ""], ["iTunes Store", 2003, "itunes"],
  ["Facebook", 2004, ""], ["Firefox", 2004, "mozilla firefox"], ["Flickr", 2004, ""], ["Gmail", 2004, ""], ["GoPro", 2004, "action camera"],
  ["Motorola Razr", 2004, "flip phone|razr"], ["Nintendo DS", 2004, "ds"], ["PSP", 2004, "playstation portable"], ["Podcast", 2004, "podcasting|podcasts"],
  ["World of Warcraft", 2004, "wow"], ["Airbus A380", 2005, "a380"], ["Etsy", 2005, ""], ["Face Transplant", 2005, ""], ["Git", 2005, ""], ["Google Maps", 2005, ""],
  ["Guitar Hero", 2005, ""], ["Reddit", 2005, ""], ["Self-Driving Car", 2005, "driverless car|autonomous car"], ["Xbox 360", 2005, ""], ["YouTube", 2005, ""],
  ["Amazon Web Services", 2006, "aws|cloud computing"], ["Blu-ray", 2006, "bluray"], ["Google Docs", 2006, ""], ["Google Translate", 2006, ""], ["HPV Vaccine", 2006, ""],
  ["MacBook", 2006, ""], ["PlayStation 3", 2006, "ps3"], ["Roblox", 2006, ""], ["Spotify", 2006, "music streaming"], ["Twitter", 2006, ""], ["Wii", 2006, "nintendo wii"],
  ["Google Street View", 2007, "street view"], ["Hashtag", 2007, ""], ["Kindle", 2007, "e-reader|ereader"], ["M-Pesa", 2007, "mobile money"], ["SoundCloud", 2007, ""],
  ["Tumblr", 2007, ""], ["Airbnb", 2008, ""], ["Android", 2008, ""], ["App Store", 2008, "apps|mobile app"], ["Dropbox", 2008, "cloud storage"], ["DuckDuckGo", 2008, ""],
  ["GitHub", 2008, ""], ["Google Chrome", 2008, "chrome"], ["Roku", 2008, "streaming stick"], ["Stack Overflow", 2008, ""], ["Tesla Roadster", 2008, "tesla"],
  ["4G", 2009, ""], ["Angry Birds", 2009, ""], ["FarmVille", 2009, ""], ["Fitbit", 2009, "fitness tracker"], ["Go Language", 2009, "golang"],
  ["Kickstarter", 2009, "crowdfunding"], ["Microsoft Bing", 2009, "bing"], ["Minecraft", 2009, ""], ["Uber", 2009, "ride hailing"], ["Venmo", 2009, ""],
  ["WhatsApp", 2009, "whats app"], ["Air Fryer", 2010, "airfryer"], ["Camera Drone", 2010, "drone|quadcopter|parrot ar drone"], ["FaceTime", 2010, ""],
  ["Instagram", 2010, ""], ["Instant Pot", 2010, ""], ["Kinect", 2010, ""], ["Loom Bands", 2010, "rainbow loom"], ["Pinterest", 2010, ""],
  ["Samsung Galaxy S", 2010, "samsung galaxy"], ["iPad", 2010, "tablet"], ["Chromebook", 2011, ""], ["Curiosity Rover", 2011, "mars rover"], ["Duolingo", 2011, ""],
  ["Siri", 2011, "voice assistant"], ["Smart Thermostat", 2011, "nest thermostat|nest"], ["Snapchat", 2011, ""], ["Thunderbolt", 2011, ""], ["Twitch", 2011, ""],
  ["WeChat", 2011, ""], ["Candy Crush", 2012, "candy crush saga"], ["Lightning Cable", 2012, "lightning connector"], ["Raspberry Pi", 2012, ""],
  ["Tinder", 2012, "dating app"], ["Zoom", 2012, "video call"], ["Chromecast", 2013, ""], ["Docker", 2013, ""], ["Google Glass", 2013, "smart glasses"],
  ["Hoverboard", 2013, "self-balancing scooter|balance board"], ["PlayStation 4", 2013, "ps4"], ["Slack", 2013, ""], ["Telegram App", 2013, "telegram"], ["Vine", 2013, ""],
  ["Xbox One", 2013, ""], ["Amazon Echo", 2014, "alexa|smart speaker|amazon alexa"], ["Apple Pay", 2014, ""], ["NFT", 2014, "non-fungible token"], ["Signal", 2014, ""],
  ["Swift", 2014, ""], ["USB-C", 2014, ""], ["AlphaGo", 2015, ""], ["Apple Watch", 2015, "smartwatch"], ["Discord", 2015, ""], ["Ethereum", 2015, ""],
  ["Malaria Vaccine", 2015, ""], ["Microsoft Edge", 2015, ""], ["Rust", 2015, "rust language"], ["AirPods", 2016, "wireless earbuds|earbuds"],
  ["Impossible Burger", 2016, "plant-based burger|veggie burger"], ["Oculus Rift", 2016, "oculus"], ["PlayStation VR", 2016, ""], ["Pokémon Go", 2016, ""],
  ["TikTok", 2016, "tik tok"], ["Fortnite", 2017, ""], ["Nintendo Switch", 2017, ""], ["Ozempic", 2017, "semaglutide|weight loss jab"],
  ["Transformer Model", 2017, "large language model|llm"], ["Among Us", 2018, ""], ["5G", 2019, ""], ["Foldable Phone", 2019, "folding phone|galaxy fold"],
  ["Starlink", 2019, "satellite internet"], ["GPT-3", 2020, ""], ["PlayStation 5", 2020, "ps5"], ["AirTag", 2021, "air tag"],
  ["DALL-E", 2021, "dall-e 2|ai image generator"], ["James Webb Space Telescope", 2021, "jwst|webb telescope"], ["Mars Helicopter", 2021, "ingenuity"],
  ["Wordle", 2021, ""], ["ChatGPT", 2022, "chat gpt"], ["Steam Deck", 2022, ""], ["Threads", 2023, ""], ["Apple Vision Pro", 2024, "vision pro"]
];

function cabinetNorm(s) {
  return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim()
    .replace(/^(the|a|an) /, "");
}
let CABINET_CATALOGUE = null;
// The catalogue: one entry per invention, { name, year, labels } where
// labels are its normalised name and other names. Bank items first.
function cabinetCatalogue() {
  if (CABINET_CATALOGUE) return CABINET_CATALOGUE;
  const entry = (item, aliases) => {
    const labels = [item.name, ...String(aliases || "").split("|").filter(Boolean)].map(cabinetNorm);
    return { ...item, labels: [...new Set(labels)] };
  };
  CABINET_CATALOGUE = [
    ...INVENTIONS.map((i) => entry(i, CABINET_BANK_ALIASES[i.name])),
    ...CABINET_EXTRA.map(([name, year, aliases]) => entry({ name, year }, aliases))
  ];
  return CABINET_CATALOGUE;
}
function cabinetFind(name) {
  return cabinetCatalogue().find((e) => e.name === name) || null;
}
function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}
// What the player typed, read as a catalogue entry: an exact name or
// other name first; else one close spelling (1 slip from 5 letters,
// 2 from 9). null when nothing fits or two entries fit equally.
function cabinetResolve(typed) {
  const q = cabinetNorm(typed);
  if (!q) return null;
  const cat = cabinetCatalogue();
  const exact = cat.find((e) => e.labels.includes(q));
  if (exact) return exact;
  if (q.length < 5) return null;
  const limit = q.length >= 9 ? 2 : 1;
  let best = null, bestD = limit + 1, tie = false;
  for (const e of cat) {
    for (const l of e.labels) {
      const d = editDistance(q, l);
      if (d < bestD) { best = e; bestD = d; tie = false; } else if (d === bestD && best !== e) tie = true;
    }
  }
  return best && !tie ? best : null;
}
// Up to `limit` catalogue names for the typing box, best first: a
// name or other name that starts with the text, then one with a word
// that does. Names only, never years.
function cabinetSuggest(typed, limit) {
  const q = cabinetNorm(typed);
  if (q.length < 2) return [];
  const scored = [];
  for (const e of cabinetCatalogue()) {
    let s = 9;
    e.labels.forEach((l, i) => {
      if (l.startsWith(q)) s = Math.min(s, i === 0 ? 0 : 1);
      else if ((" " + l).includes(" " + q)) s = Math.min(s, i === 0 ? 2 : 3);
    });
    if (s < 9) scored.push([s, e.name]);
  }
  scored.sort((x, y) => x[0] - y[0] || x[1].localeCompare(y[1]));
  return scored.slice(0, limit || 6).map((x) => x[1]);
}
function formatCabinetYear(y) {
  return y < 0 ? `${-y} BC` : String(y);
}

function cabinetPoints(gap) {
  const g = Math.max(1, Math.abs(Math.round(gap)));
  return Math.round(1000 * Math.exp(-(g - 1) / 8));
}
function cabinetTier(gap) {
  const g = Math.abs(gap);
  return CABINET_TIERS.find((t) => g <= t.max);
}
function cabinetRank(total) {
  return CABINET_RANKS.find((r) => total < r.below).name;
}
function formatPoints(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function cabinetPuzzleNumber(dateString) {
  if (typeof dateString !== "string" || dateString < CABINET_START) return null;
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.floor((parse(dateString) - parse(CABINET_START)) / 86400000) + 1;
}
// How many catalogue entries (the anchor itself excluded) fall in each
// tier for this anchor, in CABINET_TIERS order.
function cabinetTierCounts(anchor) {
  const counts = CABINET_TIERS.map(() => 0);
  for (const e of cabinetCatalogue()) {
    if (e.name === anchor.name) continue;
    const g = Math.abs(e.year - anchor.year);
    counts[CABINET_TIERS.findIndex((t) => g <= t.max)]++;
  }
  return counts;
}
// Anchors: photographed exhibits from 1700 on with 4+ bank neighbours
// within 10 years, and at least one answer in every tier, Masterpiece
// included.
function cabinetAnchorPool(items) {
  return items.filter((a) => a.year >= 1700 &&
    items.filter((b) => b !== a && Math.abs(b.year - a.year) <= 10).length >= 4 &&
    cabinetTierCounts(a).every((n) => n > 0));
}
// Seven anchors for a date, { anchor } each: photographed exhibits from
// 1700 on with near neighbours, at least 15 years apart.
function generateCabinet(dateString) {
  const rng = mulberry32(seedFromDate("cabinet:" + dateString));
  const eligible = cabinetAnchorPool(INVENTIONS);
  const rounds = [];
  while (rounds.length < CABINET_ROUNDS) {
    const pool = eligible.filter((a) => rounds.every((r) => Math.abs(r.anchor.year - a.year) >= CABINET_ANCHOR_GAP));
    if (pool.length === 0) break;
    rounds.push({ anchor: pool[Math.floor(rng() * pool.length)] });
  }
  return rounds;
}
// Why an answer can't be taken for this round, or "" if it can.
function cabinetRefusal(entry, round, earlierPicks) {
  if (!entry) return "unknown";
  if (entry.name === round.anchor.name) return "anchor";
  if ((earlierPicks || []).includes(entry.name)) return "repeat";
  return "";
}
// The closest catalogue entries to a round's anchor (the anchor itself
// excluded), nearest first; ties by name.
function cabinetClosest(round, n) {
  const a = round.anchor.year;
  return cabinetCatalogue().filter((e) => e.name !== round.anchor.name)
    .sort((x, y) => Math.abs(x.year - a) - Math.abs(y.year - a) || x.name.localeCompare(y.name))
    .slice(0, n);
}

function cabinetKey(dateString) {
  return CABINET_PREFIX + dateString;
}
function saveCabinetPicks(storage, dateString, picks) {
  try { storage.setItem(cabinetKey(dateString), JSON.stringify({ v: 2, picks })); } catch (_) {}
}
// Answers stored for the date, checked against the catalogue and the
// day's anchors: stops at the first that could not have been taken.
function loadCabinetPicks(storage, dateString, rounds) {
  let rec = null;
  try { rec = JSON.parse(storage.getItem(cabinetKey(dateString))); } catch (_) { rec = null; }
  if (!rec || rec.v !== 2 || !Array.isArray(rec.picks)) return [];
  const out = [];
  for (let i = 0; i < rec.picks.length && i < rounds.length; i++) {
    if (cabinetRefusal(cabinetFind(rec.picks[i]), rounds[i], out)) break;
    out.push(rec.picks[i]);
  }
  return out;
}
function scoreCabinetPicks(rounds, picks) {
  return picks.map((name, i) => {
    const r = rounds[i];
    const item = cabinetFind(name);
    const gap = Math.abs(item.year - r.anchor.year);
    return { item, anchor: r.anchor, gap, points: cabinetPoints(gap), tier: cabinetTier(gap) };
  });
}
function cabinetTotal(results) {
  return results.reduce((s, r) => s + r.points, 0);
}
// Spoiler-free share: number, score, rank, one square per round
// (green within 10 years, black otherwise). No names, no years.
function buildCabinetShareText(dateString, results) {
  if (!Array.isArray(results) || results.length !== CABINET_ROUNDS) return "";
  const n = cabinetPuzzleNumber(dateString);
  const total = cabinetTotal(results);
  const head = n === null ? "Firstdle Cabinet" : `Firstdle Cabinet No. ${n}`;
  const squares = results.map((r) => (r.gap <= 10 ? "🟩" : "⬛")).join("");
  return `${head}\n${formatPoints(total)} / ${formatPoints(CABINET_MAX)} · ${cabinetRank(total)}\n${squares}\nfirstdle.io`;
}
function cabinetDateLabel(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${d} ${months[m - 1]} ${y}`;
}
function cabinetGapText(item, anchor) {
  const g = Math.abs(item.year - anchor.year);
  if (g === 0) return "the same year as";
  return `${g} ${g === 1 ? "year" : "years"} ${item.year > anchor.year ? "after" : "before"}`;
}
function cabinetTagHTML(tier) {
  return `<span class="cab-tag tier-${tier.id}">${escapeHTML(tier.name)}</span>`;
}
// A framed card; the year, when shown, written with BC for old ones.
function cabinetCardHTML(item, withYear) {
  return timelineCardHTML({ name: item.name, year: formatCabinetYear(item.year) }, withYear);
}
// The reveal's list: the closest catalogue entries plus the player's
// answer, nearest first, each with year, years off, tier and points.
function buildCabinetListHTML(round, pickedName) {
  const rows = cabinetClosest(round, 5);
  if (!rows.some((e) => e.name === pickedName)) rows.push(cabinetFind(pickedName));
  const gapOf = (o) => Math.abs(o.year - round.anchor.year);
  return rows.sort((x, y) => gapOf(x) - gapOf(y)).map((o) => {
    const g = gapOf(o);
    return `<li class="cab-row${o.name === pickedName ? " is-picked" : ""}"><span class="cab-row-name">${escapeHTML(o.name)} <span class="cab-row-year">${formatCabinetYear(o.year)}</span></span><span class="cab-row-gap">${g === 0 ? "same year" : cabinetGapText(o, round.anchor)}</span>${cabinetTagHTML(cabinetTier(g))}<span class="cab-pts">+${formatPoints(cabinetPoints(g))}</span></li>`;
  }).join("");
}
// The reveal track (inc-084): a timeline centred on the anchor, one
// band per tier on each side, widths fixed so every tier is visible.
// Band edges fall half-way between whole years (1.5, 4.5, 10.5, 30.5).
const CABINET_TRACK_BANDS = [
  { to: 1.5, at: 6 }, { to: 4.5, at: 15 }, { to: 10.5, at: 25 }, { to: 30.5, at: 36 }, { to: 6000, at: 46 }
];
// Reveal beats (ms): the answer drops onto the anchor, travels to its
// year, lands; then the tier and points, then the rest of the reveal.
const CABINET_REVEAL_T = { drop: 420, hold: 160, travel: 1100, stamp: 320, count: 520, rest: 260 };
// Horizontal position (percent of the track) for a year offset from
// the anchor: 50 at the anchor, later years to the right.
function cabinetTrackPos(offset) {
  const g = Math.abs(offset);
  let from = 0, at0 = 0, x = CABINET_TRACK_BANDS[CABINET_TRACK_BANDS.length - 1].at;
  for (const [i, b] of CABINET_TRACK_BANDS.entries()) {
    if (g <= b.to || i === CABINET_TRACK_BANDS.length - 1) {
      const f = i === CABINET_TRACK_BANDS.length - 1 ? Math.log(g / from) / Math.log(b.to / from) : (g - from) / (b.to - from);
      x = at0 + (b.at - at0) * Math.min(1, Math.max(0, f));
      break;
    }
    from = b.to; at0 = b.at;
  }
  return Math.round((50 + Math.sign(offset) * x) * 100) / 100;
}
// The whole-year offset at a track position: the inverse of
// cabinetTrackPos, so the year shown matches where the marker is.
function cabinetTrackOffset(pos) {
  const side = Math.sign(pos - 50);
  if (!side) return 0;
  let lo = 0, hi = 6000;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (Math.abs(cabinetTrackPos(mid) - 50) < Math.abs(pos - 50)) lo = mid; else hi = mid;
  }
  return side * Math.round(hi);
}
function cabinetTrackHTML(round, pickedName) {
  const a = round.anchor.year;
  const picked = cabinetFind(pickedName);
  const off = picked.year - a;
  const tier = cabinetTier(Math.abs(off));
  const pos = cabinetTrackPos(off);
  const zones = [];
  CABINET_TRACK_BANDS.forEach((b, i) => {
    const inner = i === 0 ? 0 : CABINET_TRACK_BANDS[i - 1].at;
    const id = CABINET_TIERS[i].id;
    const hit = id === tier.id;
    if (i === 0) zones.push(`<span class="cab-zone z-${id}${hit ? " is-hit" : ""}" style="left:${50 - b.at}%;width:${2 * b.at}%"></span>`);
    else for (const side of [-1, 1]) {
      const hitSide = hit && Math.sign(off) === side;
      zones.push(`<span class="cab-zone z-${id}${hitSide ? " is-hit" : ""}" style="left:${side < 0 ? 50 - b.at : 50 + inner}%;width:${b.at - inner}%"></span>`);
    }
  });
  const edges = [1, 4, 10, 30].flatMap((g) => [-g, g]).map((g) =>
    `<span class="cab-edge-year" style="left:${cabinetTrackPos(g + Math.sign(g) * .5)}%">${a + g}</span>`).join("");
  const ghosts = cabinetClosest(round, 3).filter((e) => e.name !== pickedName).map((e) =>
    `<span class="cab-ghost" style="left:${cabinetTrackPos(e.year - a)}%" title="${escapeHTML(e.name)} ${formatCabinetYear(e.year)}"></span>`).join("");
  const align = pos < 18 ? "is-left" : pos > 82 ? "is-right" : "";
  return `<div class="cab-track" tabindex="-1" aria-label="Skip the animation" data-pos="${pos}" data-from="${a}" data-to="${picked.year}">` +
    `<div class="cab-rail" aria-hidden="true">${zones.join("")}<span class="cab-rail-line"></span>${ghosts}` +
    `<span class="cab-pin"><span class="cab-pin-label">${escapeHTML(round.anchor.name)} ${a}</span></span>${edges}` +
    `<span class="cab-runner" style="--x:${pos - 50}%"><span class="cab-token ${align}"><span class="cab-token-name">${escapeHTML(picked.name)}</span>` +
    `<span class="cab-token-year">${formatCabinetYear(picked.year)}</span></span><span class="cab-dot-big"></span></span></div>` +
    `<p class="cab-landing">${cabinetTagHTML(tier)} <span class="cab-landing-pts">+${formatPoints(cabinetPoints(Math.abs(off)))}</span></p></div>`;
}
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
// Plays the reveal on a track built by cabinetTrackHTML. With motion
// reduced (or no animation frames) it shows the end state at once.
// Calls done() when everything is shown. Returns a cancel function.
function playCabinetReveal(track, points, scoreFrom, done) {
  const T = CABINET_REVEAL_T;
  const reduced = document.documentElement.getAttribute("data-motion") === "reduced" || typeof requestAnimationFrame !== "function";
  const runner = track.querySelector(".cab-runner");
  const yearEl = track.querySelector(".cab-token-year");
  const ptsEl = track.querySelector(".cab-landing-pts");
  const scoreEl = document.getElementById("cab-score");
  const from = Number(track.dataset.from), to = Number(track.dataset.to);
  const dx = Number(track.dataset.pos) - 50;
  const finish = () => {
    track.classList.add("is-dropped", "is-landed", "is-scored");
    track.classList.remove("is-playing");
    runner.style.transform = `translateX(${dx}%)`;
    yearEl.textContent = formatCabinetYear(to);
    ptsEl.textContent = `+${formatPoints(points)}`;
    if (scoreEl) scoreEl.textContent = `Score: ${formatPoints(scoreFrom + points)}`;
    done();
  };
  if (reduced) { finish(); return () => {}; }
  let cancelled = false, raf = 0;
  const timers = [];
  const later = (ms, fn) => timers.push(setTimeout(() => { if (!cancelled) fn(); }, ms));
  if (scoreEl) scoreEl.textContent = `Score: ${formatPoints(scoreFrom)}`;
  runner.style.transform = "translateX(0%)";
  yearEl.textContent = formatCabinetYear(from);
  ptsEl.textContent = "+0";
  track.classList.add("is-playing");
  requestAnimationFrame(() => track.classList.add("is-dropped"));
  const tween = (ms, step, then) => {
    const t0 = performance.now();
    const frame = (now) => {
      if (cancelled) return;
      const t = Math.min(1, (now - t0) / ms);
      step(t);
      if (t < 1) raf = requestAnimationFrame(frame); else then();
    };
    raf = requestAnimationFrame(frame);
  };
  later(T.drop + T.hold, () => tween(T.travel, (t) => {
    const e = easeOutCubic(t);
    runner.style.transform = `translateX(${(dx * e).toFixed(2)}%)`;
    yearEl.textContent = formatCabinetYear(t === 1 ? to : from + cabinetTrackOffset(50 + dx * e));
  }, () => {
    track.classList.add("is-landed");
    later(T.stamp, () => {
      track.classList.add("is-scored");
      tween(T.count, (t) => {
        const p = Math.round(points * easeOutCubic(t));
        ptsEl.textContent = `+${formatPoints(p)}`;
        if (scoreEl) scoreEl.textContent = `Score: ${formatPoints(scoreFrom + p)}`;
      }, () => later(T.rest, () => { track.classList.remove("is-playing"); done(); }));
    });
  }));
  return () => { cancelled = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); finish(); };
}

let cabDate = null, cabRounds = null, cabPicks = [];
let cabRevealCancel = null;

function cabinetStorage() { return gameStorage(); }

function startCabinet() {
  document.getElementById("start-screen").hidden = true;
  document.getElementById("game").hidden = true;
  document.getElementById("end-screen").hidden = true;
  document.getElementById("timeline-screen").hidden = true;
  document.getElementById("cabinet-screen").hidden = false;
  cabDate = getTodayDateString();
  cabRounds = generateCabinet(cabDate);
  cabPicks = loadCabinetPicks(cabinetStorage(), cabDate, cabRounds);
  const n = cabinetPuzzleNumber(cabDate);
  document.getElementById("cabinet-title").textContent = n === null ? "Cabinet" : `Cabinet No. ${n}`;
  const go = () => {
    if (cabPicks.length >= CABINET_ROUNDS) showCabinetEnd();
    else { showCabinetRound(); document.getElementById("cab-input").focus(); }
  };
  loadImageIndex(fetch).then((index) => { setImageIndex(index); go(); }).catch(go);
}

function renderCabinetHud() {
  const results = scoreCabinetPicks(cabRounds, cabPicks);
  document.getElementById("cab-round").textContent = `Round ${Math.min(cabPicks.length + 1, CABINET_ROUNDS)} / ${CABINET_ROUNDS}`;
  document.getElementById("cab-score").textContent = `Score: ${formatPoints(cabinetTotal(results))}`;
  document.getElementById("cab-pips").innerHTML = cabRounds.map((_, i) =>
    `<span class="cab-pip${i < cabPicks.length ? " is-done" : ""}${i === cabPicks.length ? " is-now" : ""}"></span>`).join("");
}

function showCabinetRound() {
  const r = cabRounds[cabPicks.length];
  document.getElementById("cab-play").hidden = false;
  document.getElementById("cab-end").hidden = true;
  document.getElementById("cab-reveal").hidden = true;
  document.getElementById("cab-form").hidden = false;
  renderCabinetHud();
  document.getElementById("cab-anchor").innerHTML = cabinetCardHTML(r.anchor, false);
  document.getElementById("cab-prompt").textContent = `Name an invention made as close in date as you can to: ${r.anchor.name}`;
  document.getElementById("cab-answer").innerHTML = "";
  const input = document.getElementById("cab-input");
  input.value = "";
  input.disabled = false;
  document.getElementById("cab-hint").textContent = "";
  renderCabinetSuggestions();
}

function renderCabinetSuggestions() {
  const box = document.getElementById("cab-suggest");
  const names = cabinetSuggest(document.getElementById("cab-input").value, 6);
  box.innerHTML = names.map((n) => `<li><button type="button" class="cab-sugg" data-name="${escapeHTML(n)}">${escapeHTML(n)}</button></li>`).join("");
  box.hidden = names.length === 0;
  box.querySelectorAll(".cab-sugg").forEach((b) =>
    b.addEventListener("click", () => submitCabinetAnswer(b.dataset.name)));
}

const CABINET_REFUSAL_TEXT = {
  unknown: "That isn't in the museum's catalogue yet. Try another name, or pick from the list.",
  anchor: "That's the invention itself. Name a different one.",
  repeat: "That's already in your cabinet today. Name a different one."
};

function submitCabinetAnswer(typed) {
  if (cabPicks.length >= CABINET_ROUNDS) return;
  const r = cabRounds[cabPicks.length];
  const entry = cabinetResolve(typed);
  const why = cabinetRefusal(entry, r, cabPicks);
  if (why) {
    document.getElementById("cab-hint").textContent = CABINET_REFUSAL_TEXT[why];
    document.getElementById("cab-input").focus();
    return;
  }
  const scoreBefore = cabinetTotal(scoreCabinetPicks(cabRounds, cabPicks));
  cabPicks = [...cabPicks, entry.name];
  saveCabinetPicks(cabinetStorage(), cabDate, cabPicks);
  const res = scoreCabinetPicks(cabRounds, cabPicks)[cabPicks.length - 1];
  renderCabinetHud();
  document.getElementById("cab-round").textContent = `Round ${cabPicks.length} / ${CABINET_ROUNDS}`;
  document.getElementById("cab-form").hidden = true;
  document.getElementById("cab-suggest").hidden = true;
  document.getElementById("cab-anchor").innerHTML = cabinetCardHTML(r.anchor, true);
  const best = cabinetClosest(r, 1)[0];
  const bestGap = Math.abs(best.year - r.anchor.year);
  const bestLine = res.gap <= bestGap ? "Nobody can beat that." : `Closest in the catalogue: ${best.name}, ${formatCabinetYear(best.year)}.`;
  const readAs = cabinetNorm(typed) !== cabinetNorm(entry.name) && !entry.labels.includes(cabinetNorm(typed))
    ? `<span class="cab-best">Read as ${escapeHTML(entry.name)}.</span><br>` : "";
  document.getElementById("cab-verdict").innerHTML =
    `${readAs}<strong>${escapeHTML(entry.name)}, ${formatCabinetYear(entry.year)}</strong> · ${cabinetGapText(entry, r.anchor)} ${escapeHTML(r.anchor.name)}.<br><span class="cab-best">${escapeHTML(bestLine)}</span>`;
  const wrap = document.getElementById("cab-scale-wrap");
  wrap.innerHTML = cabinetTrackHTML(r, entry.name);
  document.getElementById("cab-list").innerHTML = buildCabinetListHTML(r, entry.name);
  const next = document.getElementById("cab-next");
  next.textContent = cabPicks.length >= CABINET_ROUNDS ? "See your cabinet" : "Next round";
  const reveal = document.getElementById("cab-reveal");
  reveal.classList.remove("is-done");
  reveal.hidden = false;
  const track = wrap.querySelector(".cab-track");
  const sr = document.getElementById("sr-status");
  const finish = () => {
    cabRevealCancel = null;
    track.removeEventListener("click", skip);
    track.removeEventListener("keydown", keySkip);
    document.getElementById("cab-answer").innerHTML = cabinetCardHTML(entry, true);
    reveal.classList.add("is-done");
    if (sr) sr.textContent = `${entry.name}, ${formatCabinetYear(entry.year)}: ${cabinetGapText(entry, r.anchor)} ${r.anchor.name}. ${res.tier.name}, ${res.points} points. ${bestLine}`;
    next.focus();
  };
  const skip = () => { if (cabRevealCancel) cabRevealCancel(); };
  const keySkip = (ev) => { if (ev.key === "Enter" || ev.key === " " || ev.key === "Escape") { ev.preventDefault(); skip(); } };
  track.addEventListener("click", skip);
  track.addEventListener("keydown", keySkip);
  const cancel = playCabinetReveal(track, res.points, scoreBefore, finish);
  if (!reveal.classList.contains("is-done")) { cabRevealCancel = cancel; track.focus({ preventScroll: true }); }
}

function nextCabinet() {
  if (cabRevealCancel) cabRevealCancel();
  if (cabPicks.length >= CABINET_ROUNDS) showCabinetEnd();
  else { showCabinetRound(); document.getElementById("cab-input").focus(); }
}

function showCabinetEnd() {
  const results = scoreCabinetPicks(cabRounds, cabPicks);
  const total = cabinetTotal(results);
  document.getElementById("cab-play").hidden = true;
  document.getElementById("cab-end").hidden = false;
  document.getElementById("cab-rank").textContent = cabinetRank(total);
  document.getElementById("cab-total").textContent = `${formatPoints(total)} of ${formatPoints(CABINET_MAX)}`;
  const close = results.reduce((b, r) => (r.gap < b.gap ? r : b), results[0]);
  document.getElementById("cab-case").innerHTML = results.map((r) =>
    `<div class="cab-cell${r.tier.id === "storage" ? " is-lost" : ""}">${cabinetCardHTML(r.item, true)}<span class="cab-cell-gap">${r.gap} ${r.gap === 1 ? "yr" : "yrs"} from ${escapeHTML(r.anchor.name)}</span><span class="cab-cell-foot">${cabinetTagHTML(r.tier)}<span class="cab-pts">+${formatPoints(r.points)}</span></span></div>`
  ).join("") + `<div class="cab-cell cab-plaque"><span class="cab-plaque-title">${escapeHTML(document.getElementById("cabinet-title").textContent)}</span><span>${escapeHTML(cabinetDateLabel(cabDate))}</span><span>Closest: ${close.gap} ${close.gap === 1 ? "year" : "years"} off</span></div>`;
  document.getElementById("cab-share-status").textContent = "";
  document.getElementById("cab-share-text").hidden = true;
  const sr = document.getElementById("sr-status");
  if (sr) sr.textContent = `Cabinet complete. ${formatPoints(total)} of ${formatPoints(CABINET_MAX)}. You rank as ${cabinetRank(total)}.`;
  document.getElementById("cab-rank").focus();
}

async function handleCabinetShare() {
  const text = buildCabinetShareText(cabDate, scoreCabinetPicks(cabRounds, cabPicks));
  if (!text) return;
  const shareFn = typeof navigator !== "undefined" && typeof navigator.share === "function" ? (d) => navigator.share(d) : null;
  const outcome = await shareText(text, shareFn, typeof navigator !== "undefined" ? navigator.clipboard : undefined);
  const status = document.getElementById("cab-share-status");
  const ta = document.getElementById("cab-share-text");
  if (outcome === "shared") status.textContent = "Shared.";
  else if (outcome === "copied") status.textContent = "Copied to clipboard.";
  else if (outcome === "cancelled") status.textContent = "";
  else { status.textContent = "Copy the result below:"; ta.value = text; ta.hidden = false; ta.select(); }
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { INVENTIONS, TOTAL_ROUNDS, pairKey, evaluatePick, mulberry32, seedFromDate, getTodayDateString, pickPairWithRng, generateDailyPairs, loadFrozenSchedule, pairsFromFrozen, getDailyPairs, previousDateString, computeDayStreak, DAILY_KEY_PREFIX, dailyStorageKey, saveDailyResult, getSavedDailyDates, loadDayStreak, recordGameResult, completeDailyRun, computeBestStreak, getSavedDailyDates, computeDailyStats, buildShareText, recordOutcome, buildOutcomeRow, shareText, copyText, findDatasetItem, buildRevealFacts, buildOutcomeAnnouncement, buildCompletionAnnouncement, difficultyBand, pickFreePlayPair, tallyPracticePick, runIsComplete, THEMES, themeItems, pairInTheme, MOTION_KEY, resolveMotion, buildGapLabel, REVEAL_T, revealSchedule, buildDigitStrip, endSetSchedule, buildCardHTML, THEME_KEY, resolveTheme, accessionFor, buildInitials, setImageIndex, imageFor, loadImageIndex, plateInnerHTML, buildPhotoCredits, makeControllerReloadGuard, onControllerChange, refreshRegistration, watchRegistrationUpdates, isDailyLocked, TIMELINE_BEST_KEY, TIMELINE_GUARD_YEARS, timelinePool, trueSlot, boundingDistance, isAmbiguousPlacement, dealTimelineCard, createTimelineRun, applyPlacement, loadTimelineBest, saveTimelineBest, timelineCardHTML, timelineTallyHTML, timelineEndHeading, wrongGapMark, gapIsMarked, buildTimelineLineHTML, sweepTimelineLine, TIMELINE_DAILY_START, TIMELINE_AVOID_FROM, timelineDailyAvoidSet,TIMELINE_DAILY_CARDS, isTimelineDailyFinished, normaliseDailyRun, TIMELINE_DAILY_PREFIX, timelineDailyKey, timelineDailyPuzzleNumber, timelineDailySequence, saveTimelineDailyRecord, loadTimelineDailyRecord, getTimelineDailyDates, timelineDailyStats, buildTimelineShareText, buildRoundStripHTML, historyFromDailyRecord, DAILY_PROGRESS_PREFIX, dailyProgressKey, deriveRunCounters, buildDailyProgressRecord, saveDailyProgress, loadDailyProgress, clearDailyProgress, clearStaleDailyProgress, resumeStateFromProgress, STATS_BASE, STATS_MIN_N, statsSubmittedKey, betterThanPercent, validDayStats, submitDailyStats, buildStatsGraphHTML, buildStatsLines, shareTextWithPercentile, FIRST_DAILY_START, firstDailyPuzzleNumber, buildShareLabel, CABINET_ROUNDS, CABINET_MAX, CABINET_START, CABINET_PREFIX, CABINET_TIERS, CABINET_RANKS, CABINET_BANK_ALIASES, CABINET_EXTRA, cabinetNorm, cabinetCatalogue, cabinetFind, editDistance, cabinetResolve, cabinetSuggest, formatCabinetYear, cabinetRefusal, cabinetClosest, cabinetPoints, cabinetTier, cabinetRank, formatPoints, cabinetPuzzleNumber, cabinetTierCounts, cabinetAnchorPool, generateCabinet, cabinetKey, saveCabinetPicks, loadCabinetPicks, scoreCabinetPicks, cabinetTotal, buildCabinetShareText, cabinetGapText, cabinetTrackPos, cabinetTrackOffset, cabinetTrackHTML, CABINET_TRACK_BANDS, CABINET_REVEAL_T, buildCabinetListHTML, MARGIN_CLOSE_YEARS };
}

if (typeof document !== "undefined" && document.getElementById("choice-a")) {
  document.getElementById("choice-a").addEventListener("click", () => handlePick(0));
  document.getElementById("choice-b").addEventListener("click", () => handlePick(1));
  document.getElementById("next-btn").addEventListener("click", nextRound);
  document.getElementById("play-again-btn").addEventListener("click", () => startGame(mode));
  // Service worker registration (inc-020): feature-detected and
  // failure-isolated — any error or unsupported environment leaves the
  // game exactly as it was. Runs only in this game-page bootstrap, so
  // tests.html never registers. On localhost (the dev/test server) any
  // existing registration is removed instead, so local edits and the
  // test suite are never served from the cache.
  try {
    if ("serviceWorker" in navigator) {
      if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
        navigator.serviceWorker.getRegistrations()
          .then((rs) => rs.forEach((r) => r.unregister()))
          .catch(() => {});
      } else {
        // Update hooks (inc-040): reload once when a new worker
        // takes control of an already-controlled page, and force
        // an update check on every visit + visibility return.
        const swGuard = makeControllerReloadGuard(navigator.serviceWorker.controller);
        navigator.serviceWorker.addEventListener("controllerchange", () =>
          onControllerChange(swGuard, () => requestUpdateReload(), navigator.serviceWorker.controller));
        // Worker-side rescue handshake (inc-046): a newly activated
        // worker asks open clients to acknowledge the update before
        // it navigates any client that stays silent. A page that
        // can send this ack has live update hooks (the
        // controllerchange reload above) and is handling the update
        // itself, so the worker leaves it alone.
        navigator.serviceWorker.addEventListener("message", (event) => {
          if (event.data && event.data.type === "firstdle-update-available" && navigator.serviceWorker.controller) {
            try {
              navigator.serviceWorker.controller.postMessage({ type: "firstdle-update-ack", version: event.data.version });
            } catch (_) { /* the ack is best-effort */ }
          }
        });
        const registerSW = () => navigator.serviceWorker.register("sw.js")
          .then((registration) => watchRegistrationUpdates(registration, document, window))
          .catch(() => {});
        if (document.readyState === "complete") registerSW();
        else window.addEventListener("load", registerSW, { once: true });
      }
    }
  } catch (_) { /* service worker is an enhancement only */ }
  // Exhibit images (inc-038): load the sidecar once at startup. If a
  // round is already on screen unpicked when it arrives, re-render
  // that round so its plates pick the photographs up.
  loadImageIndex(fetch).then((index) => {
    setImageIndex(index);
    const btnA = document.getElementById("choice-a");
    if (currentPair && btnA && !btnA.disabled && !document.getElementById("game").hidden) {
      showRound(currentPair.a, currentPair.b);
    }
  }).catch(() => {});
  document.getElementById("timeline-btn").addEventListener("click", () => startTimeline());
  document.getElementById("cabinet-btn").addEventListener("click", () => startCabinet());
  document.getElementById("cab-next").addEventListener("click", () => nextCabinet());
  document.getElementById("cab-input").addEventListener("input", () => {
    document.getElementById("cab-hint").textContent = "";
    renderCabinetSuggestions();
  });
  document.getElementById("cab-form").addEventListener("submit", (e) => {
    e.preventDefault();
    submitCabinetAnswer(document.getElementById("cab-input").value);
  });
  document.getElementById("cab-share-btn").addEventListener("click", () => handleCabinetShare());
  document.getElementById("cab-quit-btn").addEventListener("click", () => {
    if (cabRevealCancel) cabRevealCancel();
    showStartScreen(true);
    const sr = document.getElementById("sr-status");
    if (sr) sr.textContent = "";
  });
  document.getElementById("tl-endless-btn").addEventListener("click", () => {
    if (tlIndexPromise) tlIndexPromise.then(index => { setImageIndex(index); beginTimelineRun(index); });
  });
  document.getElementById("tl-daily-btn").addEventListener("click", () => {
    // inc-080: wait for the frozen schedule too, so the avoid list (from
    // TIMELINE_AVOID_FROM) is the same whether or not the Daily was opened
    // first. loadFrozenSchedule never rejects; on a failed fetch it gives
    // null and the run deals without the avoid list.
    if (tlIndexPromise) Promise.all([tlIndexPromise, loadFrozenSchedule()])
      .then(([index]) => { setImageIndex(index); beginTimelineDaily(index); });
  });
  document.getElementById("tl-menu-btn").addEventListener("click", () => showTimelineChoice());
  document.getElementById("tl-share-btn").addEventListener("click", () => handleTimelineShare());
  document.getElementById("tl-play-endless-btn").addEventListener("click", () => {
    if (tlIndexPromise) tlIndexPromise.then(index => { setImageIndex(index); beginTimelineRun(index); });
  });
  document.getElementById("tl-quit-btn").addEventListener("click", () => {
    showStartScreen(true);
    const sr = document.getElementById("sr-status");
    if (sr) sr.textContent = "";
    flushUpdateReload();
  });
  document.getElementById("tl-again-btn").addEventListener("click", () => {
    // Play again always restarts Endless in place (inc-059-fix2);
    // it no longer flushes a deferred update reload first — that
    // flush is what made it intermittently return home instead.
    if (tlIndexPromise) tlIndexPromise.then(index => beginTimelineRun(index));
  });
  document.getElementById("daily-btn").addEventListener("click", () => startGame("daily"));
  document.getElementById("free-play-btn").addEventListener("click", () => startGame("free"));
  document.getElementById("practice-btn").addEventListener("click", () => startGame("practice"));
  document.getElementById("end-practice-btn").addEventListener("click", endPractice);
  // Changing difficulty takes effect from the next pair: `difficulty` is
  // read when a pair is generated, never stored at run start (inc-017).
  document.getElementById("difficulty").addEventListener("change", (e) => {
    if (e.target && e.target.name === "difficulty") difficulty = e.target.value;
  });
  // Same rule for theme: read at generation time, never stored (inc-019).
  document.getElementById("theme").addEventListener("change", (e) => {
    if (e.target && e.target.name === "theme") theme = e.target.value;
  });
  document.getElementById("change-mode-btn").addEventListener("click", () => showStartScreen(true));
  document.getElementById("share-btn").addEventListener("click", handleShare);
  // Motion toggle (inc-036): flips the stored preference; with no
  // stored preference the OS setting rules (and keeps ruling, via the
  // change listener, until the player chooses explicitly).
  const motionBtn = document.getElementById("motion-toggle");
  const syncMotionBtn = () => { motionBtn.textContent = motionSetting === "full" ? "Motion: On" : "Motion: Off"; };
  refreshMotion();
  syncMotionBtn();
  motionBtn.addEventListener("click", () => {
    try { window.localStorage.setItem(MOTION_KEY, motionSetting === "full" ? "off" : "on"); } catch (_) {}
    refreshMotion();
    syncMotionBtn();
  });
  if (typeof window.matchMedia === "function") {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", () => { if (!storedMotionPref()) { refreshMotion(); syncMotionBtn(); } });
    }
  }
  // Theme toggle (inc-037): mirrors the motion toggle. The pre-paint
  // bootstrap has already applied the resolved theme; this keeps the
  // label honest and persists explicit choices to firstdle-theme.
  const themeBtn = document.getElementById("theme-toggle");
  const syncThemeBtn = () => { themeBtn.textContent = themeSetting === "dark" ? "Theme: Dark" : "Theme: Light"; };
  refreshTheme();
  syncThemeBtn();
  themeBtn.addEventListener("click", () => {
    try { window.localStorage.setItem(THEME_KEY, themeSetting === "dark" ? "light" : "dark"); } catch (_) {}
    refreshTheme();
    syncThemeBtn();
  });
  if (typeof window.matchMedia === "function") {
    const mqTheme = window.matchMedia("(prefers-color-scheme: dark)");
    if (typeof mqTheme.addEventListener === "function") {
      mqTheme.addEventListener("change", () => { if (!storedThemePref()) { refreshTheme(); syncThemeBtn(); } });
    }
  }
  // Pointer spotlight (inc-064): a mouse-only pointermove hook that
  // feeds --spot-x/--spot-y to the hovered card's media window, where
  // the stylesheet's light pool rests. Purely decorative; touch and
  // pen pointers never move the light.
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const media = e.target && e.target.closest ? e.target.closest(".window-media") : null;
    if (!media || typeof media.getBoundingClientRect !== "function") return;
    const r = media.getBoundingClientRect();
    if (!r.width || !r.height) return;
    media.style.setProperty("--spot-x", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
    media.style.setProperty("--spot-y", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
  });
  // Elapsed folding (inc-065): when the page hides or closes, bank
  // the open segment into the in-progress record so the run's elapsed
  // time never counts the closed interval; on return, a fresh segment
  // starts from the banked base.
  const foldRunElapsed = () => {
    if (mode !== "daily" || !dailyProgressActive) return;
    runElapsedBaseMs = currentRunElapsedMs();
    runSegmentStartMs = null;
    persistDailyProgress();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) foldRunElapsed();
    else if (mode === "daily" && dailyProgressActive && runSegmentStartMs === null) runSegmentStartMs = Date.now();
  });
  window.addEventListener("pagehide", foldRunElapsed);
  // Held-key guard: with focus moving to Next / first choice after a pick,
  // a held Enter or Space must not auto-activate the newly focused button.
  document.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ") && e.target && e.target.tagName === "BUTTON") {
      e.preventDefault();
    }
  });
  showStartScreen();
}
