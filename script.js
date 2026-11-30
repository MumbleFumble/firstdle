"use strict";

// Dataset: commonly accepted invention / introduction years.
// All years are distinct to avoid tied pairs; contested items are omitted.
const INVENTIONS = [
  { name: "Paper", year: 105,
    source: "Encyclopaedia Britannica, 'Paper'",
    yearNote: "Year Cai Lun, a Chinese court official, is traditionally credited with presenting papermaking to the emperor; paper itself existed in China earlier, so 105 is the conventional date." },
  { name: "Seismoscope", year: 132,
    source: "Encyclopaedia Britannica, 'Seismograph'",
    yearNote: "Year Zhang Heng presented his seismoscope in Han-dynasty China — an urn whose dragons dropped balls to indicate the direction of a distant earthquake." },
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
  { name: "Mercator Projection", year: 1569,
    source: "Encyclopaedia Britannica, 'Mercator projection'",
    yearNote: "Year Gerardus Mercator published his world map with the projection that bears his name — the first chart on which a straight line is a constant compass bearing, still the basis of navigation charts." },
  { name: "Knitting Machine", year: 1589,
    source: "Encyclopaedia Britannica, 'Knitting machine'",
    yearNote: "Year William Lee invented the stocking frame in England, the first knitting machine, mechanising the production of stockings." },
  { name: "Compound Microscope", year: 1590,
    source: "Encyclopaedia Britannica, 'Microscope'",
    yearNote: "Approximate year (c. 1590) the first compound microscope was made in the Netherlands, credited to Hans and Zacharias Janssen; the attribution is genuinely contested." },
  { name: "Telescope", year: 1608,
    source: "Encyclopaedia Britannica, 'Telescope'",
    yearNote: "Year Hans Lippershey applied for a patent in the Netherlands; priority is genuinely contested with Jacob Metius and Zacharias Janssen." },
  { name: "Slide Rule", year: 1622,
    source: "Encyclopaedia Britannica, 'Slide rule'",
    yearNote: "Year William Oughtred devised the slide rule in England, setting two logarithmic scales side by side; slide rules remained the engineer's calculator for the next 350 years." },
  { name: "Vernier Scale", year: 1631,
    source: "Encyclopaedia Britannica, 'Vernier scale'",
    yearNote: "Year Pierre Vernier published his scale in France, letting rulers and calipers be read far more precisely than their smallest marked division." },
  { name: "Mechanical Calculator", year: 1642,
    source: "Science Museum Group — Pascaline mechanical calculator",
    yearNote: "Year Blaise Pascal began building his Pascaline, a geared calculator that added and subtracted for his father's tax work." },
  { name: "Barometer", year: 1643,
    source: "Encyclopaedia Britannica, 'Barometer'",
    yearNote: "Year Evangelista Torricelli performed his mercury-tube experiment in Florence, producing the first barometer." },
  { name: "Air Pump", year: 1650,
    source: "Science Museum, London — Guericke's air pump",
    yearNote: "Year Otto von Guericke built his air pump in Magdeburg, Germany, later using it for the famous Magdeburg hemispheres vacuum demonstration." },
  { name: "Pendulum Clock", year: 1656,
    source: "Encyclopaedia Britannica, 'Clock'",
    yearNote: "Year Christiaan Huygens designed the pendulum clock (built in 1657), the first timekeeper accurate to minutes per day." },
  { name: "Reflecting Telescope", year: 1668,
    source: "Encyclopaedia Britannica, 'Reflecting telescope'",
    yearNote: "Year Isaac Newton built the first reflecting telescope in England, using a curved mirror instead of lenses to form the image." },
  { name: "Balance-Spring Watch", year: 1675,
    source: "Science Museum, London — Huygens' balance spring",
    yearNote: "Year Christiaan Huygens presented a watch regulated by a balance spring in Paris, making watches far more accurate; Robert Hooke claimed he had invented the spring first, and the priority dispute was never settled." },
  { name: "Pressure Cooker", year: 1679,
    source: "Science Museum Group — Denis Papin's steam digester",
    yearNote: "Year Denis Papin demonstrated his steam digester in London, a sealed vessel that cooked under pressure and included a safety valve." },
  { name: "Piano", year: 1700,
    source: "The Metropolitan Museum of Art, Heilbrunn Timeline — Bartolomeo Cristofori",
    yearNote: "Approximate year (c. 1700) Bartolomeo Cristofori built the first pianoforte in Florence; the earliest surviving Cristofori piano is dated 1720." },
  { name: "Seed Drill", year: 1701,
    source: "Encyclopaedia Britannica, 'Seed drill'",
    yearNote: "Year Jethro Tull developed his horse-drawn seed drill in England, sowing seeds in neat rows at a controlled depth instead of scattering them by hand." },
  { name: "Coke Iron Smelting", year: 1709,
    source: "Encyclopaedia Britannica, 'Abraham Darby'",
    yearNote: "Year Abraham Darby first smelted iron ore with coke at Coalbrookdale, England, freeing ironmaking from scarce charcoal and helping to fuel the Industrial Revolution." },
  { name: "Tuning Fork", year: 1711,
    source: "Encyclopaedia Britannica, 'Tuning fork'",
    yearNote: "Year John Shore invented the tuning fork in London, giving musicians and scientists a reliable standard of pitch." },
  { name: "Steam Engine", year: 1712,
    source: "Science Museum, London — Newcomen engine collection",
    yearNote: "Year Thomas Newcomen's first atmospheric engine was installed at a Staffordshire colliery; Thomas Savery had patented a different steam pump earlier, in 1698." },
  { name: "Thermometer", year: 1714,
    source: "Encyclopaedia Britannica, 'Thermometer'",
    yearNote: "Year Daniel Fahrenheit built the first reliable mercury thermometer and introduced his temperature scale." },
  { name: "Sextant", year: 1731,
    source: "Royal Museums Greenwich — The sextant",
    yearNote: "Year John Hadley in England and Thomas Godfrey in America independently produced the first practical reflecting instruments (strictly octants) for navigation at sea." },
  { name: "Flying Shuttle", year: 1733,
    source: "Encyclopaedia Britannica, 'Flying shuttle'",
    yearNote: "Year John Kay patented the flying shuttle in England, roughly doubling a weaver's speed and driving demand for the spinning machines that followed." },
  { name: "Franklin Stove", year: 1742,
    source: "The Franklin Institute — Franklin Stove",
    yearNote: "Year Benjamin Franklin designed his metal-lined fireplace insert in Philadelphia, which heated rooms far more efficiently than an open fire." },
  { name: "Leyden Jar", year: 1745,
    source: "Encyclopaedia Britannica, 'Leyden jar'",
    yearNote: "Year Ewald Georg von Kleist built the first Leyden jar capacitor in Germany; Pieter van Musschenbroek developed it independently in Leiden a few months later." },
  { name: "Lightning Rod", year: 1752,
    source: "Encyclopaedia Britannica, 'Lightning rod'",
    yearNote: "Year of Benjamin Franklin's famous kite experiment and his published design for a pointed lightning rod to protect buildings." },
  { name: "Achromatic Lens", year: 1758,
    source: "Encyclopaedia Britannica, 'Achromatic lens'",
    yearNote: "Year John Dollond patented the achromatic lens in London, correcting the colour fringing of telescopes; Chester Moore Hall had made one earlier, in 1733, but never sold it." },
  { name: "Marine Chronometer", year: 1759,
    source: "Royal Museums Greenwich — John Harrison's marine timekeepers",
    yearNote: "Year John Harrison completed his H4 marine timekeeper in London; its sea trial to Jamaica in 1761-62 proved a clock could keep longitude." },
  { name: "Roller Skates", year: 1760,
    source: "Encyclopaedia Britannica, 'Roller skate'",
    yearNote: "Year John Joseph Merlin demonstrated his roller skates in London, famously skating into a mirror at a masquerade ball while playing the violin." },
  { name: "Spinning Jenny", year: 1764,
    source: "Encyclopaedia Britannica, 'Spinning jenny'",
    yearNote: "Year James Hargreaves invented the multi-spindle spinning jenny in Lancashire; he patented it in 1770." },
  { name: "Water Frame", year: 1769,
    source: "Encyclopaedia Britannica, 'Water frame'",
    yearNote: "Year Richard Arkwright patented the water frame in England, a water-powered spinning machine whose strong yarn suited factory production." },
  { name: "Submarine", year: 1776,
    source: "Smithsonian National Museum of American History — Bushnell's Turtle submarine",
    yearNote: "Year David Bushnell's Turtle, a one-man hand-powered submersible, made the first submarine attack, against HMS Eagle in New York Harbour." },
  { name: "Spinning Mule", year: 1779,
    source: "Encyclopaedia Britannica, 'Spinning mule'",
    yearNote: "Year Samuel Crompton invented the spinning mule in England, combining features of the spinning jenny and the water frame to spin strong, fine yarn." },
  { name: "Hot Air Balloon", year: 1783,
    source: "Smithsonian National Air and Space Museum — Montgolfier ballooning history",
    yearNote: "Year of the Montgolfier brothers' first public demonstration and, later that year, the first untethered manned free flight." },
  { name: "Bifocals", year: 1784,
    source: "Smithsonian National Museum of American History — Franklin's bifocals",
    yearNote: "Year Benjamin Franklin described his 'double spectacles' in a letter from Paris; he is generally credited with inventing bifocals around this time, though the evidence is his own correspondence." },
  { name: "Power Loom", year: 1785,
    source: "Science Museum, London — Cartwright's power loom",
    yearNote: "Year Edmund Cartwright patented his first power loom in Britain, mechanising weaving; practical success took decades of improvement." },
  { name: "Gas Lighting", year: 1792,
    source: "Science Museum, London — William Murdoch and gas lighting",
    yearNote: "Year William Murdoch first lit his Cornish home with coal gas, the first practical use of gas lighting." },
  { name: "Cotton Gin", year: 1794,
    source: "Smithsonian National Museum of American History — Eli Whitney cotton gin",
    yearNote: "Year Eli Whitney received his US patent for the cotton gin, which separated seeds from cotton fibre far faster than by hand." },
  { name: "Hydraulic Press", year: 1795,
    source: "Encyclopaedia Britannica, 'Hydraulic press'",
    yearNote: "Year Joseph Bramah patented the hydraulic press in London, using Pascal's principle to multiply force with pressurised water." },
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
  { name: "Electric Motor", year: 1821,
    source: "Science Museum, London — Faraday's electromagnetic rotation",
    yearNote: "Year Michael Faraday demonstrated electromagnetic rotation in London — a wire circling a magnet — the principle on which every electric motor works." },
  { name: "Mackintosh Raincoat", year: 1823,
    source: "Encyclopaedia Britannica, 'Charles Macintosh'",
    yearNote: "Year Charles Macintosh patented waterproof fabric in Glasgow, sandwiching rubber dissolved in naphtha between two layers of cloth — the original 'mackintosh' raincoat." },
  { name: "Portland Cement", year: 1824,
    source: "Encyclopaedia Britannica, 'Portland cement'",
    yearNote: "Year Joseph Aspdin patented Portland cement in Leeds, England, named for its resemblance to Portland stone; it became the basis of modern concrete." },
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
  { name: "Surgical Anaesthesia", year: 1842,
    source: "Encyclopaedia Britannica, 'Anaesthesia'",
    yearNote: "Year Crawford Long first used ether as a surgical anaesthetic in Georgia, US; he did not publish until 1849, and William Morton's public demonstration in Boston in 1846 is what spread the practice." },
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
  { name: "Ophthalmoscope", year: 1851,
    source: "Encyclopaedia Britannica, 'Ophthalmoscope'",
    yearNote: "Year Hermann von Helmholtz invented the ophthalmoscope in Germany, letting doctors see inside the living eye for the first time." },
  { name: "Gyroscope", year: 1852,
    source: "Science Museum, London — Foucault's gyroscope",
    yearNote: "Year Léon Foucault invented the gyroscope in Paris to make Earth's rotation visible, and gave the device its name." },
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
  { name: "Lead-Acid Battery", year: 1859,
    source: "Encyclopaedia Britannica, 'Storage battery'",
    yearNote: "Year Gaston Planté invented the lead-acid battery in France, the first practical rechargeable battery — its descendants still start most cars." },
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
  { name: "Wind Tunnel", year: 1871,
    source: "Encyclopaedia Britannica, 'Wind tunnel'",
    yearNote: "Year Francis Wenham built the first wind tunnel in England — a long box with a fan-driven stream of air for testing wings and airframes." },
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
  { name: "Seismograph", year: 1880,
    source: "Encyclopaedia Britannica, 'Seismograph'",
    yearNote: "Year John Milne and colleagues built the first modern seismograph in Japan, recording earthquakes as traces instead of merely indicating them, as Zhang Heng's seismoscope had." },
  { name: "Electric Iron", year: 1882,
    source: "Smithsonian National Museum of American History — Electric iron",
    yearNote: "Year Henry Seeley patented the electric flat iron in New York, one of the first electric heating appliances in the home." },
  { name: "Cash Register", year: 1883,
    source: "Encyclopaedia Britannica, 'Cash register'",
    yearNote: "Year James Ritty and John Birch received their US patent for the mechanical cash register in Ohio, designed to stop bartenders pocketing the takings." },
  { name: "Steam Turbine", year: 1884,
    source: "Encyclopaedia Britannica, 'Steam turbine'",
    yearNote: "Year Charles Parsons patented his steam turbine in England, far more efficient than piston steam engines; turbines still generate most of the world's electricity." },
  { name: "Automobile", year: 1885,
    source: "Encyclopaedia Britannica, 'Automobile'",
    yearNote: "Year Karl Benz built the Patent-Motorwagen, the first purpose-built automobile; its patent was granted in January 1886." },
  { name: "Dishwasher", year: 1886,
    source: "Smithsonian National Museum of American History — Josephine Cochrane dishwasher",
    yearNote: "Year Josephine Cochrane received her US patent for the first practical dishwashing machine, designed to protect her fine china." },
  { name: "Gramophone", year: 1887,
    source: "Encyclopaedia Britannica, 'Gramophone'",
    yearNote: "Year Emile Berliner patented the gramophone in the US; unlike Edison's cylinder phonograph it played flat discs, which were far easier to mass-produce — the format that built the record industry." },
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
  { name: "Ferris Wheel", year: 1893,
    source: "Encyclopaedia Britannica, 'Ferris wheel'",
    yearNote: "Year George Ferris's great wheel opened at the World's Columbian Exposition in Chicago, built as an American engineering landmark to rival the Eiffel Tower." },
  { name: "Kinetoscope", year: 1894,
    source: "Encyclopaedia Britannica, 'Kinetoscope'",
    yearNote: "Year Edison's Kinetoscope parlours opened in New York — the first commercial motion-picture viewing, one viewer at a time peering into a cabinet at a loop of film." },
  { name: "Radio", year: 1895,
    source: "Encyclopaedia Britannica, 'Radio'",
    yearNote: "Year of Guglielmo Marconi's first wireless transmissions in Italy; Alexander Popov demonstrated a receiver in Russia the same year, and priority between early pioneers is genuinely contested." },
  { name: "Diesel Engine", year: 1897,
    source: "Encyclopaedia Britannica, 'Diesel engine'",
    yearNote: "Year Rudolf Diesel's first fully successful compression-ignition engine ran at Augsburg; his original patent dates to 1892." },
  { name: "Remote Control", year: 1898,
    source: "Encyclopaedia Britannica, 'Nikola Tesla'",
    yearNote: "Year Nikola Tesla demonstrated a radio-controlled boat in New York, the first wireless remote control; spectators who could not see how it worked suspected magic." },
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
  { name: "Cloud Chamber", year: 1911,
    source: "Encyclopaedia Britannica, 'Cloud chamber'",
    yearNote: "Year C.T.R. Wilson completed his cloud chamber in Cambridge, England, making the paths of individual subatomic particles visible as trails of droplets." },
  { name: "Zipper", year: 1913,
    source: "Encyclopaedia Britannica, 'Zipper'",
    yearNote: "Year Gideon Sundback developed the modern slide fastener in the US; his key patent was filed the following year and granted in 1917." },
  { name: "Traffic Light", year: 1914,
    source: "Smithsonian National Museum of American History — Traffic signal",
    yearNote: "Year the first electric traffic signal was installed in Cleveland, Ohio, with red and green lights; a yellow light followed in 1920." },
  { name: "Tank", year: 1916,
    source: "Encyclopaedia Britannica, 'Tank'",
    yearNote: "Year tanks were first used in battle, by the British at the Somme during the First World War, after secret development in 1915." },
  { name: "Tractor", year: 1917,
    source: "Encyclopaedia Britannica, 'Tractor'",
    yearNote: "Year Henry Ford's Fordson went into mass production in the US, the first tractor cheap enough to replace the farm horse for ordinary farmers." },
  { name: "Sonar", year: 1918,
    source: "Encyclopaedia Britannica, 'Sonar'",
    yearNote: "Year the first practical active sonar systems (called ASDIC in Britain) were developed during the First World War to detect submarines." },
  { name: "Mass Spectrometer", year: 1919,
    source: "Encyclopaedia Britannica, 'Mass spectrograph'",
    yearNote: "Year Francis Aston built the first mass spectrograph in Cambridge, England, weighing atoms and revealing the existence of isotopes — atoms of one element with different masses." },
  { name: "Band-Aid", year: 1920,
    source: "Johnson & Johnson — Our history: Band-Aid Brand",
    yearNote: "Year Earle Dickson, a Johnson & Johnson employee, devised the adhesive bandage for his wife; Johnson & Johnson marketed it from 1921." },
  { name: "Insulin", year: 1921,
    source: "NobelPrize.org — Insulin (Nobel Prize in Physiology or Medicine 1923)",
    yearNote: "Year Frederick Banting and Charles Best isolated insulin at the University of Toronto; the first patient was treated in January 1922." },
  { name: "Blender", year: 1922,
    source: "Smithsonian National Museum of American History — Blender",
    yearNote: "Year Stephen Poplawski patented his electric blender in Wisconsin, designed for mixing soda-fountain drinks; Fred Waring's 'Blendor' popularised it for food in the 1930s." },
  { name: "Autogyro", year: 1923,
    source: "Encyclopaedia Britannica, 'Autogiro'",
    yearNote: "Year Juan de la Cierva's autogiro made its first successful flight in Spain; its free-spinning rotor kept it aloft at very low speeds, a stepping stone to the helicopter." },
  { name: "Electroencephalograph", year: 1924,
    source: "Encyclopaedia Britannica, 'Electroencephalography'",
    yearNote: "Year Hans Berger recorded the first human electroencephalogram (EEG) in Germany, picking up the brain's electrical rhythms through the scalp." },
  { name: "Loudspeaker", year: 1925,
    source: "Encyclopaedia Britannica, 'Loudspeaker'",
    yearNote: "Year Chester Rice and Edward Kellogg patented the moving-coil loudspeaker in the US, the design still used in almost every speaker today." },
  { name: "Liquid-Fuel Rocket", year: 1926,
    source: "Smithsonian National Air and Space Museum — Robert Goddard's first liquid-propellant rocket",
    yearNote: "Year Robert Goddard launched the first liquid-fuel rocket at Auburn, Massachusetts; the flight lasted 2.5 seconds." },
  { name: "Television", year: 1927,
    source: "Encyclopaedia Britannica, 'Television'",
    yearNote: "Year Philo Farnsworth made the first fully electronic television transmission; John Logie Baird had demonstrated a mechanical system earlier (1925–26), so 'first' depends on electronic vs mechanical." },
  { name: "Penicillin", year: 1928,
    source: "NobelPrize.org — Penicillin (Nobel Prize in Physiology or Medicine 1945)",
    yearNote: "Year Alexander Fleming noticed a Penicillium mould killing bacteria at St Mary's Hospital, London; its development into a drug came in 1940-41." },
  { name: "Flight Simulator", year: 1929,
    source: "Encyclopaedia Britannica, 'Flight simulator'",
    yearNote: "Year Edwin Link patented his Link Trainer in the US, the first flight simulator, which taught pilots to fly on instruments without leaving the ground." },
  { name: "Frozen Food", year: 1930,
    source: "Encyclopaedia Britannica, 'Birdseye, Clarence'",
    yearNote: "Year Clarence Birdseye's quick-frozen foods first went on retail sale in Springfield, Massachusetts, using his fast-freezing process." },
  { name: "Electron Microscope", year: 1931,
    source: "Science Museum, London — Electron microscope",
    yearNote: "Year Max Knoll and Ernst Ruska built the first electron microscope in Berlin, using electron beams to magnify far beyond the limits of optical microscopes." },
  { name: "Radio Telescope", year: 1932,
    source: "National Radio Astronomy Observatory — Karl Jansky",
    yearNote: "Year Karl Jansky detected radio waves from the Milky Way at Bell Telephone Laboratories, founding radio astronomy; Grote Reber built the first dish radio telescope in 1937." },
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
  { name: "Walkie-Talkie", year: 1940,
    source: "Encyclopaedia Britannica, 'Walkie-talkie'",
    yearNote: "Year Motorola developed the SCR-300 backpack radio for the US Army — the first set widely called a 'walkie-talkie', letting infantry carry two-way radio into the field." },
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
  { name: "Heart-Lung Machine", year: 1953,
    source: "Encyclopaedia Britannica, 'Heart-lung machine'",
    yearNote: "Year John Gibbon performed the first successful open-heart operation using a heart-lung machine in Philadelphia, temporarily taking over the work of the patient's heart and lungs." },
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
  { name: "Industrial Robot", year: 1961,
    source: "Encyclopaedia Britannica, 'Industrial robot'",
    yearNote: "Year the first Unimate robot arm began work on a General Motors line in New Jersey, moving hot die-cast parts — the start of industrial robotics." },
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
  { name: "Polymerase Chain Reaction", year: 1983,
    source: "NobelPrize.org — Kary Mullis (PCR)",
    yearNote: "Year Kary Mullis conceived the polymerase chain reaction (PCR) in California, a way to copy one DNA segment millions of times over; he received the Nobel Prize in Chemistry for it." },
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
  { name: "QR Code", year: 1994,
    source: "Encyclopaedia Britannica, 'QR code'",
    yearNote: "Year a Denso Wave team led by Masahiro Hara created the QR code in Japan to track car parts; Denso let the patent be used freely, which helped it spread worldwide." },
  { name: "DVD", year: 1995,
    source: "Encyclopaedia Britannica, 'DVD'",
    yearNote: "Year the DVD format was announced by a consortium of electronics companies; players and discs launched in 1996-97." },
  { name: "USB", year: 1996,
    source: "Encyclopaedia Britannica, 'USB'",
    yearNote: "Year the USB 1.0 standard was released, giving computers one universal socket for peripherals; it came from a seven-company group whose technical lead was Intel's Ajay Bhatt." },
  { name: "Wi-Fi", year: 1997,
    source: "Encyclopaedia Britannica, 'Wi-Fi'",
    yearNote: "Year the first IEEE 802.11 wireless networking standard was released, the technology later branded Wi-Fi; the Wi-Fi Alliance formed in 1999." },
  { name: "Google Search", year: 1998,
    source: "Encyclopaedia Britannica, 'Google'",
    yearNote: "Year Larry Page and Sergey Brin founded Google and launched its search engine from Stanford, ranking pages by their links." },
  { name: "Bluetooth", year: 1999,
    source: "Bluetooth Special Interest Group — The history of Bluetooth",
    yearNote: "Year the Bluetooth 1.0 specification was released, standardising short-range wireless links between devices." },
  { name: "Segway", year: 2001,
    source: "Encyclopaedia Britannica, 'Segway'",
    yearNote: "Year Dean Kamen's Segway PT was unveiled in the US — a self-balancing two-wheeled electric transporter steered by leaning." },
  { name: "Roomba", year: 2002,
    source: "Smithsonian National Museum of American History — Roomba",
    yearNote: "Year iRobot launched the Roomba in the US, the first commercially successful robot vacuum cleaner; it navigated by bumping and turning rather than by mapping the room." },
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

const TOTAL_ROUNDS = 10;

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
// The current Daily run's per-round outcomes, in order (inc-027).
// In-memory only — never written to any storage; reset on every
// startGame, appended to on each answered Daily round.
let dailyOutcomes = [];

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
// (inc-017, extended inc-019): (i) random attempts with band +
// no-repeat; (ii) a random pick from the unused in-band pairs;
// (iii) relax the NO-REPEAT rule only — needs at least 2 in-band pairs
// to alternate between; (iv) relax the BAND — only when the in-band
// pool is empty or a single used-up pair — serving an in-pool pair
// from any band, unused first; (v) throw if the pool has < 2 items.
// The pool (theme) is NEVER relaxed. Always terminates.
function pickFreePlayPair(rng, used, band, lastPairKey, poolItems) {
  const pool = poolItems || INVENTIONS;
  if (pool.length < 2) throw new Error("pickFreePlayPair: fewer than 2 items in the pool");
  for (let attempt = 0; attempt < 1000; attempt++) {
    const ca = pool[Math.floor(rng() * pool.length)];
    const cb = pool[Math.floor(rng() * pool.length)];
    if (ca === cb) continue;
    if (difficultyBand(ca, cb) !== band) continue;
    const k = pairKey(ca, cb);
    if (used.has(k)) continue;
    used.add(k);
    return rng() < 0.5 ? [ca, cb] : [cb, ca];
  }
  const serve = (candidates) => {
    const [a, b] = candidates[Math.floor(rng() * candidates.length)];
    used.add(pairKey(a, b));
    return rng() < 0.5 ? [a, b] : [b, a];
  };
  const allPairs = poolPairs(pool);
  const inBand = allPairs.filter(([a, b]) => difficultyBand(a, b) === band);
  const unusedInBand = inBand.filter(([a, b]) => !used.has(pairKey(a, b)));
  if (unusedInBand.length) return serve(unusedInBand);
  if (inBand.length >= 2) {
    const notLast = inBand.filter(([a, b]) => pairKey(a, b) !== lastPairKey);
    return serve(notLast.length ? notLast : inBand);
  }
  const unusedAny = allPairs.filter(([a, b]) => !used.has(pairKey(a, b)));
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

// --- Frozen daily schedule (puzzles.json) ---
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
let frozenSchedule = null;
let frozenSchedulePromise = null;

function loadFrozenSchedule() {
  if (frozenSchedule) return Promise.resolve(frozenSchedule);
  if (!frozenSchedulePromise) {
    if (typeof fetch === "undefined") return Promise.resolve(null);
    frozenSchedulePromise = fetch("puzzles.json")
      .then(res => (res.ok ? res.json() : null))
      .then(data => { frozenSchedule = data; return data; })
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
  const dates = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith(DAILY_KEY_PREFIX)) {
      dates.push(key.slice(DAILY_KEY_PREFIX.length));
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
  const distribution = new Array(11).fill(0); // index = score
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
  const stats = computeDailyStats(window.localStorage, getTodayDateString());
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
    srLabel.textContent = `${score} out of ${TOTAL_ROUNDS}: ${count} ${count === 1 ? "game" : "games"}`;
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
// Spoiler-free by construction: the text contains only the game name, the
// daily date, the score, and (when > 0) the day streak — never any
// invention names or years from the day's pairs.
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
function buildOutcomeRow(outcomes, scoreValue, totalRounds) {
  if (!Array.isArray(outcomes) || outcomes.length !== totalRounds) return "";
  if (!outcomes.every((o) => typeof o === "boolean")) return "";
  if (outcomes.filter((o) => o).length !== scoreValue) return "";
  return outcomes.map((o) => (o ? "🟩" : "🟥")).join("");
}

function buildShareText(dateString, scoreValue, totalRounds, dayStreak, outcomes) {
  let text = `Firstdle ${dateString} — ${scoreValue}/${totalRounds}`;
  if (dayStreak > 0) text += ` · Day streak: ${dayStreak}`;
  const row = buildOutcomeRow(outcomes, scoreValue, totalRounds);
  if (row) text += `\n${row}`;
  return text;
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

function showRound() {
  answered = false;
  currentPair = runPairs ? runPairs[round - 1] : pickFreePlayPair(Math.random, usedPairKeys, difficulty, currentPair ? pairKey(currentPair[0], currentPair[1]) : null, themeItems(theme));
  const [a, b] = currentPair;
  const btnA = document.getElementById("choice-a");
  const btnB = document.getElementById("choice-b");
  btnA.textContent = a.name;
  btnB.textContent = b.name;
  btnA.disabled = false;
  btnB.disabled = false;
  btnA.className = "choice";
  btnB.className = "choice";
  document.getElementById("reveal").hidden = true;
  updateHud();
  // New round: the control that had focus (Next, or a mode button) is now
  // hidden, so put focus on the first choice — the next action.
  document.getElementById("choice-a").focus();
}

function handlePick(pickedIndex) {
  if (answered) return;
  answered = true;
  const [a, b] = currentPair;
  const correctItem = a.year < b.year ? a : b;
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
  if (mode === "daily") dailyOutcomes = recordOutcome(dailyOutcomes, isCorrect);

  const btnA = document.getElementById("choice-a");
  const btnB = document.getElementById("choice-b");
  btnA.disabled = true;
  btnB.disabled = true;
  const correctBtn = correctItem === a ? btnA : btnB;
  const pickedBtn = pickedIndex === 0 ? btnA : btnB;
  correctBtn.classList.add("correct");
  if (!isCorrect) pickedBtn.classList.add("incorrect");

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
  document.getElementById("reveal").hidden = false;
  updateHud();
  // Announce the outcome and move focus to Next: the picked button is now
  // disabled, so without this focus would fall back to the top of the page.
  // Practice announcements carry the tally instead of a score/total tail.
  announce(mode === "practice"
    ? buildOutcomeAnnouncement(currentPair, pickedIndex, score, round, `Correct ${practiceTally.correct} of ${practiceTally.played}. Round ${round}.`)
    : buildOutcomeAnnouncement(currentPair, pickedIndex, score, round));
  document.getElementById("next-btn").focus();
}

// End a Practice run (the End practice control): show the session tally
// on the shared end screen with practice-only wording. Writes nothing to
// storage, offers no share; the tally is discarded when the player leaves
// (it is reset by the next Practice start and never persisted).
function endPractice() {
  if (mode !== "practice") return;
  document.getElementById("game").hidden = true;
  document.getElementById("end-screen").hidden = false;
  document.getElementById("end-title").textContent = "Practice over";
  document.getElementById("final-mode").textContent = "Practice · not saved";
  document.getElementById("final-score").textContent = `Rounds played: ${practiceTally.played}`;
  document.getElementById("final-streak").textContent = `Correct picks: ${practiceTally.correct}`;
  document.getElementById("final-day-streak").textContent = "";
  document.getElementById("share-btn").hidden = true;
  document.getElementById("share-status").textContent = "";
  document.getElementById("share-text").hidden = true;
  document.getElementById("end-title").focus();
  announce(`Practice over. ${practiceTally.played} rounds played, ${practiceTally.correct} correct picks. Nothing was saved.`);
}

function nextRound() {
  if (runIsComplete(mode, round)) {
    document.getElementById("game").hidden = true;
    document.getElementById("end-screen").hidden = false;
    document.getElementById("end-title").textContent = "Game over";
    if (mode === "daily") {
      endDayStreak = completeDailyRun(window.localStorage, dailyDate, score);
      renderStats(); // keep the start screen's panel current after a Daily run
      document.getElementById("final-day-streak").textContent = endDayStreak > 0 ? `Day streak: ${endDayStreak}` : "";
      document.getElementById("share-btn").hidden = false;
    } else {
      endDayStreak = 0;
      document.getElementById("final-day-streak").textContent = "";
      document.getElementById("share-btn").hidden = true;
    }
    document.getElementById("share-status").textContent = "";
    document.getElementById("share-text").hidden = true;
    document.getElementById("final-mode").textContent = mode === "daily" ? `Daily Puzzle — ${dailyDate}` : "";
    document.getElementById("final-score").textContent = `Final score: ${score} / ${TOTAL_ROUNDS}`;
    document.getElementById("final-streak").textContent = `Best streak: ${bestStreak}`;
    document.getElementById("end-title").focus();
    announce(buildCompletionAnnouncement(mode === "daily", score, endDayStreak));
    return;
  }
  round++;
  showRound();
}

function startGame(selectedMode) {
  mode = selectedMode === "daily" ? "daily" : selectedMode === "practice" ? "practice" : "free";
  round = 1;
  score = 0;
  streak = 0;
  bestStreak = 0;
  practiceTally = { played: 0, correct: 0 };
  dailyOutcomes = [];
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
    const text = buildShareText(dailyDate, score, TOTAL_ROUNDS, endDayStreak, dailyOutcomes);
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
  document.getElementById("daily-date").textContent = `Today's puzzle: ${getTodayDateString()}`;
  const dayStreak = loadDayStreak(window.localStorage, getTodayDateString());
  const streakEl = document.getElementById("day-streak");
  streakEl.textContent = dayStreak > 0 ? `Day streak: ${dayStreak}` : "";
  streakEl.hidden = dayStreak <= 0;
  renderStats();
  document.getElementById("start-screen").hidden = false;
  document.getElementById("game").hidden = true;
  document.getElementById("end-screen").hidden = true;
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
  const picked = pair[pickedIndex];
  const tail = tailOverride || `Score ${scoreNow}. Round ${roundNumber} of ${TOTAL_ROUNDS}.`;
  return picked === earlier
    ? `Correct. ${earlier.name}, ${earlier.year}, came before ${later.name}, ${later.year}. ${tail}`
    : `Incorrect. You picked ${picked.name}, ${picked.year}. ${earlier.name}, ${earlier.year}, came first. ${tail}`;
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
    gapText: `${correctItem.name} came first, by ${gap} year${gap === 1 ? "" : "s"}.`,
    noteText: yearNote ? `${correctItem.name}: ${yearNote}` : "",
    sourceText: source ? `Source: ${source}` : ""
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { INVENTIONS, TOTAL_ROUNDS, pairKey, evaluatePick, mulberry32, seedFromDate, getTodayDateString, pickPairWithRng, generateDailyPairs, loadFrozenSchedule, pairsFromFrozen, getDailyPairs, previousDateString, computeDayStreak, DAILY_KEY_PREFIX, dailyStorageKey, saveDailyResult, getSavedDailyDates, loadDayStreak, recordGameResult, completeDailyRun, computeBestStreak, computeDailyStats, buildShareText, recordOutcome, buildOutcomeRow, shareText, copyText, findDatasetItem, buildRevealFacts, buildOutcomeAnnouncement, buildCompletionAnnouncement, difficultyBand, pickFreePlayPair, tallyPracticePick, runIsComplete, THEMES, themeItems, pairInTheme };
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
        const registerSW = () => navigator.serviceWorker.register("sw.js").catch(() => {});
        if (document.readyState === "complete") registerSW();
        else window.addEventListener("load", registerSW, { once: true });
      }
    }
  } catch (_) { /* service worker is an enhancement only */ }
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
  // Held-key guard: with focus moving to Next / first choice after a pick,
  // a held Enter or Space must not auto-activate the newly focused button.
  document.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === "Enter" || e.key === " ") && e.target && e.target.tagName === "BUTTON") {
      e.preventDefault();
    }
  });
  showStartScreen();
}
