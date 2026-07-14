// Cascading location data for Peru: Region → Provincia → Distrito
// Covers the main regions and their most important provinces/districts with UBIGEO codes

export interface PeruLocation {
    regions: Record<string, {
        label: string
        code: string // 2-digit department code
        provincias: Record<string, {
            label: string
            code: string // 4-digit province code
            distritos: string[] // legacy string array for backward compatibility
            distritosWithUbigeo: Array<{ label: string; code: string }> // new array with 6-digit district code
        }>
    }>
}

export const peruLocations: PeruLocation = {
    regions: {
        lima: {
            label: "Lima",
            code: "15",
            provincias: {
                lima_metro: {
                    label: "Lima Metropolitana",
                    code: "1501",
                    distritos: [
                        "Ate", "Barranco", "Breña", "Carabayllo", "Chaclacayo", "Chorrillos",
                        "Cieneguilla", "Comas", "El Agustino", "Independencia", "Jesús María",
                        "La Molina", "La Victoria", "Lima (Cercado)", "Lince", "Los Olivos",
                        "Lurigancho-Chosica", "Lurín", "Magdalena del Mar", "Miraflores",
                        "Pachacámac", "Pucusana", "Pueblo Libre", "Puente Piedra",
                        "Punta Hermosa", "Punta Negra", "Rímac", "San Bartolo",
                        "San Borja", "San Isidro", "San Juan de Lurigancho",
                        "San Juan de Miraflores", "San Luis", "San Martín de Porres",
                        "San Miguel", "Santa Anita", "Santa María del Mar", "Santa Rosa",
                        "Santiago de Surco", "Surquillo", "Villa El Salvador",
                        "Villa María del Triunfo"
                    ],
                    distritosWithUbigeo: [
                        { label: "Lima (Cercado)", code: "150101" },
                        { label: "Ate", code: "150103" },
                        { label: "Barranco", code: "150104" },
                        { label: "Breña", code: "150105" },
                        { label: "Carabayllo", code: "150106" },
                        { label: "Chaclacayo", code: "150107" },
                        { label: "Chorrillos", code: "150108" },
                        { label: "Cieneguilla", code: "150109" },
                        { label: "Comas", code: "150110" },
                        { label: "El Agustino", code: "150111" },
                        { label: "Independencia", code: "150112" },
                        { label: "Jesús María", code: "150113" },
                        { label: "La Molina", code: "150114" },
                        { label: "La Victoria", code: "150115" },
                        { label: "Lince", code: "150116" },
                        { label: "Los Olivos", code: "150117" },
                        { label: "Lurigancho-Chosica", code: "150118" },
                        { label: "Lurín", code: "150119" },
                        { label: "Magdalena del Mar", code: "150120" },
                        { label: "Pueblo Libre", code: "150121" },
                        { label: "Miraflores", code: "150122" },
                        { label: "Pachacámac", code: "150123" },
                        { label: "Pucusana", code: "150124" },
                        { label: "Puente Piedra", code: "150125" },
                        { label: "Punta Hermosa", code: "150126" },
                        { label: "Punta Negra", code: "150127" },
                        { label: "Rímac", code: "150128" },
                        { label: "San Bartolo", code: "150129" },
                        { label: "San Borja", code: "150130" },
                        { label: "San Isidro", code: "150131" },
                        { label: "San Juan de Lurigancho", code: "150132" },
                        { label: "San Juan de Miraflores", code: "150133" },
                        { label: "San Luis", code: "150134" },
                        { label: "San Martín de Porres", code: "150135" },
                        { label: "San Miguel", code: "150136" },
                        { label: "Santa Anita", code: "150137" },
                        { label: "Santa María del Mar", code: "150138" },
                        { label: "Santa Rosa", code: "150139" },
                        { label: "Santiago de Surco", code: "150140" },
                        { label: "Surquillo", code: "150141" },
                        { label: "Villa El Salvador", code: "150142" },
                        { label: "Villa María del Triunfo", code: "150143" }
                    ]
                },
                callao: {
                    label: "Callao",
                    code: "0701",
                    distritos: [
                        "Callao", "Bellavista", "Carmen de la Legua Reynoso",
                        "La Perla", "La Punta", "Mi Perú", "Ventanilla"
                    ],
                    distritosWithUbigeo: [
                        { label: "Callao", code: "070101" },
                        { label: "Bellavista", code: "070102" },
                        { label: "Carmen de la Legua Reynoso", code: "070103" },
                        { label: "La Perla", code: "070104" },
                        { label: "La Punta", code: "070105" },
                        { label: "Ventanilla", code: "070106" },
                        { label: "Mi Perú", code: "070107" }
                    ]
                },
                canete: {
                    label: "Cañete",
                    code: "1505",
                    distritos: ["San Vicente de Cañete", "Asia", "Cerro Azul", "Imperial", "Lunahuaná", "Mala", "Nuevo Imperial"],
                    distritosWithUbigeo: [
                        { label: "San Vicente de Cañete", code: "150501" },
                        { label: "Asia", code: "150502" },
                        { label: "Cerro Azul", code: "150505" },
                        { label: "Imperial", code: "150507" },
                        { label: "Lunahuaná", code: "150508" },
                        { label: "Mala", code: "150509" },
                        { label: "Nuevo Imperial", code: "150510" }
                    ]
                },
                huaura: {
                    label: "Huaura",
                    code: "1508",
                    distritos: ["Huacho", "Hualmay", "Huaura", "Santa María", "Sayán", "Vegueta"],
                    distritosWithUbigeo: [
                        { label: "Huacho", code: "150801" },
                        { label: "Hualmay", code: "150805" },
                        { label: "Huaura", code: "150806" },
                        { label: "Santa María", code: "150811" },
                        { label: "Sayán", code: "150812" },
                        { label: "Vegueta", code: "150813" }
                    ]
                },
            }
        },
        arequipa: {
            label: "Arequipa",
            code: "04",
            provincias: {
                arequipa_prov: {
                    label: "Arequipa",
                    code: "0401",
                    distritos: [
                        "Arequipa (Cercado)", "Alto Selva Alegre", "Cayma", "Cerro Colorado",
                        "Characato", "Chiguata", "Jacobo Hunter", "José Luis Bustamante y Rivero",
                        "Mariano Melgar", "Miraflores", "Mollebaya", "Paucarpata",
                        "Sachaca", "Socabaya", "Tiabaya", "Uchumayo", "Yanahuara", "Yura"
                    ],
                    distritosWithUbigeo: [
                        { label: "Arequipa (Cercado)", code: "040101" },
                        { label: "Alto Selva Alegre", code: "040102" },
                        { label: "Cayma", code: "040103" },
                        { label: "Cerro Colorado", code: "040104" },
                        { label: "Characato", code: "040105" },
                        { label: "Chiguata", code: "040106" },
                        { label: "Jacobo Hunter", code: "040107" },
                        { label: "José Luis Bustamante y Rivero", code: "040108" },
                        { label: "Mariano Melgar", code: "040109" },
                        { label: "Miraflores", code: "040110" },
                        { label: "Mollebaya", code: "040111" },
                        { label: "Paucarpata", code: "040112" },
                        { label: "Sachaca", code: "040113" },
                        { label: "Socabaya", code: "040114" },
                        { label: "Tiabaya", code: "040115" },
                        { label: "Uchumayo", code: "040116" },
                        { label: "Yanahuara", code: "040117" },
                        { label: "Yura", code: "040118" }
                    ]
                },
                camana: {
                    label: "Camaná",
                    code: "0402",
                    distritos: ["Camaná", "José María Quimper", "Mariscal Cáceres", "Nicolás de Piérola", "Ocoña", "Quilca", "Samuel Pastor"],
                    distritosWithUbigeo: [
                        { label: "Camaná", code: "040201" },
                        { label: "José María Quimper", code: "040202" },
                        { label: "Mariscal Cáceres", code: "040203" },
                        { label: "Nicolás de Piérola", code: "040204" },
                        { label: "Ocoña", code: "040205" },
                        { label: "Quilca", code: "040206" },
                        { label: "Samuel Pastor", code: "040207" }
                    ]
                },
                islay: {
                    label: "Islay",
                    code: "0407",
                    distritos: ["Mollendo", "Cocachacra", "Dean Valdivia", "Islay", "Mejía", "Punta de Bombón"],
                    distritosWithUbigeo: [
                        { label: "Mollendo", code: "040701" },
                        { label: "Cocachacra", code: "040702" },
                        { label: "Dean Valdivia", code: "040703" },
                        { label: "Islay", code: "040704" },
                        { label: "Mejía", code: "040705" },
                        { label: "Punta de Bombón", code: "040706" }
                    ]
                }
            }
        },
        cusco: {
            label: "Cusco",
            code: "08",
            provincias: {
                cusco_prov: {
                    label: "Cusco",
                    code: "0801",
                    distritos: [
                        "Cusco (Cercado)", "Ccorca", "Poroy", "San Jerónimo",
                        "San Sebastián", "Santiago", "Saylla", "Wánchaq"
                    ],
                    distritosWithUbigeo: [
                        { label: "Cusco (Cercado)", code: "080101" },
                        { label: "Ccorca", code: "080102" },
                        { label: "Poroy", code: "080103" },
                        { label: "San Jerónimo", code: "080104" },
                        { label: "San Sebastián", code: "080105" },
                        { label: "Santiago", code: "080106" },
                        { label: "Saylla", code: "080107" },
                        { label: "Wánchaq", code: "080108" }
                    ]
                },
                urubamba: {
                    label: "Urubamba",
                    code: "0813",
                    distritos: ["Urubamba", "Chinchero", "Huayllabamba", "Machupicchu", "Maras", "Ollantaytambo", "Yucay"],
                    distritosWithUbigeo: [
                        { label: "Urubamba", code: "081301" },
                        { label: "Chinchero", code: "081302" },
                        { label: "Huayllabamba", code: "081303" },
                        { label: "Machupicchu", code: "081304" },
                        { label: "Maras", code: "081305" },
                        { label: "Ollantaytambo", code: "081306" },
                        { label: "Yucay", code: "081307" }
                    ]
                },
                la_convencion: {
                    label: "La Convención",
                    code: "0809",
                    distritos: ["Quillabamba", "Echarati", "Huayopata", "Maranura", "Santa Ana", "Santa Teresa"],
                    distritosWithUbigeo: [
                        { label: "Quillabamba", code: "080901" },
                        { label: "Echarati", code: "080902" },
                        { label: "Huayopata", code: "080903" },
                        { label: "Maranura", code: "080904" },
                        { label: "Santa Ana", code: "080901" },
                        { label: "Santa Teresa", code: "080908" }
                    ]
                }
            }
        },
        piura: {
            label: "Piura",
            code: "20",
            provincias: {
                piura_prov: {
                    label: "Piura",
                    code: "2001",
                    distritos: [
                        "Piura (Cercado)", "Castilla", "Catacaos", "Cura Mori",
                        "El Tallán", "La Arena", "La Unión", "Las Lomas", "Tambo Grande", "Veintiséis de Octubre"
                    ],
                    distritosWithUbigeo: [
                        { label: "Piura (Cercado)", code: "200101" },
                        { label: "Castilla", code: "200104" },
                        { label: "Catacaos", code: "200105" },
                        { label: "Cura Mori", code: "200107" },
                        { label: "El Tallán", code: "200108" },
                        { label: "La Arena", code: "200109" },
                        { label: "La Unión", code: "200110" },
                        { label: "Las Lomas", code: "200111" },
                        { label: "Tambo Grande", code: "200114" },
                        { label: "Veintiséis de Octubre", code: "200115" }
                    ]
                },
                sullana: {
                    label: "Sullana",
                    code: "2008",
                    distritos: ["Sullana", "Bellavista", "Ignacio Escudero", "Lancones", "Marcavelica", "Miguel Checa", "Querecotillo", "Salitral"],
                    distritosWithUbigeo: [
                        { label: "Sullana", code: "200801" },
                        { label: "Bellavista", code: "200802" },
                        { label: "Ignacio Escudero", code: "200803" },
                        { label: "Lancones", code: "200804" },
                        { label: "Marcavelica", code: "200805" },
                        { label: "Miguel Checa", code: "200806" },
                        { label: "Querecotillo", code: "200807" },
                        { label: "Salitral", code: "200808" }
                    ]
                },
                talara: {
                    label: "Talara",
                    code: "2007",
                    distritos: ["Pariñas", "El Alto", "La Brea", "Lobitos", "Los Órganos", "Máncora"],
                    distritosWithUbigeo: [
                        { label: "Pariñas", code: "200701" },
                        { label: "El Alto", code: "200702" },
                        { label: "La Brea", code: "200703" },
                        { label: "Lobitos", code: "200704" },
                        { label: "Los Órganos", code: "200705" },
                        { label: "Máncora", code: "200706" }
                    ]
                }
            }
        },
        la_libertad: {
            label: "La Libertad",
            code: "13",
            provincias: {
                trujillo: {
                    label: "Trujillo",
                    code: "1301",
                    distritos: [
                        "Trujillo (Cercado)", "El Porvenir", "Florencia de Mora", "Huanchaco",
                        "La Esperanza", "Laredo", "Moche", "Poroto", "Salaverry",
                        "Simbal", "Víctor Larco Herrera"
                    ],
                    distritosWithUbigeo: [
                        { label: "Trujillo (Cercado)", code: "130101" },
                        { label: "El Porvenir", code: "130102" },
                        { label: "Florencia de Mora", code: "130103" },
                        { label: "Huanchaco", code: "130104" },
                        { label: "La Esperanza", code: "130105" },
                        { label: "Laredo", code: "130106" },
                        { label: "Moche", code: "130107" },
                        { label: "Poroto", code: "130108" },
                        { label: "Salaverry", code: "130109" },
                        { label: "Simbal", code: "130110" },
                        { label: "Víctor Larco Herrera", code: "130111" }
                    ]
                },
                ascope: {
                    label: "Ascope",
                    code: "1302",
                    distritos: ["Ascope", "Chicama", "Chocope", "Magdalena de Cao", "Paiján", "Rázuri", "Santiago de Cao", "Casa Grande"],
                    distritosWithUbigeo: [
                        { label: "Ascope", code: "130201" },
                        { label: "Chicama", code: "130202" },
                        { label: "Chocope", code: "130203" },
                        { label: "Magdalena de Cao", code: "130204" },
                        { label: "Paiján", code: "130205" },
                        { label: "Rázuri", code: "130206" },
                        { label: "Santiago de Cao", code: "130207" },
                        { label: "Casa Grande", code: "130208" }
                    ]
                }
            }
        },
        lambayeque: {
            label: "Lambayeque",
            code: "14",
            provincias: {
                chiclayo: {
                    label: "Chiclayo",
                    code: "1401",
                    distritos: [
                        "Chiclayo (Cercado)", "Chongoyape", "Eten", "José Leonardo Ortiz",
                        "La Victoria", "Monsefú", "Pimentel", "Pomalca", "Reque",
                        "Santa Rosa", "Tumán"
                    ],
                    distritosWithUbigeo: [
                        { label: "Chiclayo (Cercado)", code: "140101" },
                        { label: "Chongoyape", code: "140102" },
                        { label: "Eten", code: "140103" },
                        { label: "José Leonardo Ortiz", code: "140105" },
                        { label: "La Victoria", code: "140106" },
                        { label: "Monsefú", code: "140107" },
                        { label: "Pimentel", code: "140112" },
                        { label: "Pomalca", code: "140118" },
                        { label: "Reque", code: "140113" },
                        { label: "Santa Rosa", code: "140114" },
                        { label: "Tumán", code: "140120" }
                    ]
                },
                lambayeque_prov: {
                    label: "Lambayeque",
                    code: "1403",
                    distritos: ["Lambayeque", "Íllimo", "Jayanca", "Mochumí", "Mórrope", "Motupe", "Olmos", "Pacora", "Salas", "San José", "Túcume"],
                    distritosWithUbigeo: [
                        { label: "Lambayeque", code: "140301" },
                        { label: "Íllimo", code: "140302" },
                        { label: "Jayanca", code: "140303" },
                        { label: "Mochumí", code: "140304" },
                        { label: "Mórrope", code: "140305" },
                        { label: "Motupe", code: "140306" },
                        { label: "Olmos", code: "140307" },
                        { label: "Pacora", code: "140308" },
                        { label: "Salas", code: "140309" },
                        { label: "San José", code: "140310" },
                        { label: "Túcume", code: "140311" }
                    ]
                }
            }
        },
        junin: {
            label: "Junín",
            code: "12",
            provincias: {
                huancayo: {
                    label: "Huancayo",
                    code: "1201",
                    distritos: [
                        "Huancayo (Cercado)", "Chilca", "El Tambo", "Huacrapuquio",
                        "Hualhuas", "Huancan", "Pilcomayo", "San Agustín de Cajas",
                        "San Jerónimo de Tunán", "Sapallanga", "Sicaya", "Viques"
                    ],
                    distritosWithUbigeo: [
                        { label: "Huancayo (Cercado)", code: "120101" },
                        { label: "Chilca", code: "120107" },
                        { label: "El Tambo", code: "120114" },
                        { label: "Huacrapuquio", code: "120119" },
                        { label: "Hualhuas", code: "120120" },
                        { label: "Huancan", code: "120121" },
                        { label: "Pilcomayo", code: "120129" },
                        { label: "San Agustín de Cajas", code: "120130" },
                        { label: "San Jerónimo de Tunán", code: "120131" },
                        { label: "Sapallanga", code: "120133" },
                        { label: "Sicaya", code: "120135" },
                        { label: "Viques", code: "120136" }
                    ]
                },
                satipo: {
                    label: "Satipo",
                    code: "1206",
                    distritos: ["Satipo", "Coviriali", "Llaylla", "Mazamari", "Pampa Hermosa", "Pangoa", "Río Negro", "Río Tambo"],
                    distritosWithUbigeo: [
                        { label: "Satipo", code: "120601" },
                        { label: "Coviriali", code: "120602" },
                        { label: "Llaylla", code: "120603" },
                        { label: "Mazamari", code: "120604" },
                        { label: "Pampa Hermosa", code: "120605" },
                        { label: "Pangoa", code: "120606" },
                        { label: "Río Negro", code: "120607" },
                        { label: "Río Tambo", code: "120608" }
                    ]
                }
            }
        },
        ica: {
            label: "Ica",
            code: "11",
            provincias: {
                ica_prov: {
                    label: "Ica",
                    code: "1101",
                    distritos: ["Ica (Cercado)", "La Tinguiña", "Los Aquijes", "Ocucaje", "Pachacútec", "Parcona", "Pueblo Nuevo", "Salas", "San José de Los Molinos", "San Juan Bautista", "Santiago", "Subtanjalla", "Tate", "Yauca del Rosario"],
                    distritosWithUbigeo: [
                        { label: "Ica (Cercado)", code: "110101" },
                        { label: "La Tinguiña", code: "110102" },
                        { label: "Los Aquijes", code: "110103" },
                        { label: "Ocucaje", code: "110104" },
                        { label: "Pachacútec", code: "110105" },
                        { label: "Parcona", code: "110106" },
                        { label: "Pueblo Nuevo", code: "110107" },
                        { label: "Salas", code: "110108" },
                        { label: "San José de Los Molinos", code: "110109" },
                        { label: "San Juan Bautista", code: "110110" },
                        { label: "Santiago", code: "110111" },
                        { label: "Subtanjalla", code: "110112" },
                        { label: "Tate", code: "110113" },
                        { label: "Yauca del Rosario", code: "110114" }
                    ]
                },
                nazca: {
                    label: "Nasca",
                    code: "1103",
                    distritos: ["Nasca", "Changuillo", "El Ingenio", "Marcona", "Vista Alegre"],
                    distritosWithUbigeo: [
                        { label: "Nasca", code: "110301" },
                        { label: "Changuillo", code: "110302" },
                        { label: "El Ingenio", code: "110303" },
                        { label: "Marcona", code: "110304" },
                        { label: "Vista Alegre", code: "110305" }
                    ]
                },
                pisco: {
                    label: "Pisco",
                    code: "1105",
                    distritos: ["Pisco", "Huancano", "Humay", "Independencia", "Paracas", "San Andrés", "San Clemente", "Túpac Amaru Inca"],
                    distritosWithUbigeo: [
                        { label: "Pisco", code: "110501" },
                        { label: "Huancano", code: "110502" },
                        { label: "Humay", code: "110503" },
                        { label: "Independencia", code: "110504" },
                        { label: "Paracas", code: "110505" },
                        { label: "San Andrés", code: "110506" },
                        { label: "San Clemente", code: "110507" },
                        { label: "Túpac Amaru Inca", code: "110508" }
                    ]
                }
            }
        },
        tacna: {
            label: "Tacna",
            code: "23",
            provincias: {
                tacna_prov: {
                    label: "Tacna",
                    code: "2301",
                    distritos: ["Tacna (Cercado)", "Alto de la Alianza", "Calana", "Ciudad Nueva", "Coronel Gregorio Albarracín Lanchipa", "Inclán", "Pachía", "Palca", "Pocollay", "Sama"],
                    distritosWithUbigeo: [
                        { label: "Tacna (Cercado)", code: "230101" },
                        { label: "Alto de la Alianza", code: "230102" },
                        { label: "Calana", code: "230103" },
                        { label: "Ciudad Nueva", code: "230104" },
                        { label: "Coronel Gregorio Albarracín Lanchipa", code: "230110" },
                        { label: "Inclán", code: "230105" },
                        { label: "Pachía", code: "230106" },
                        { label: "Palca", code: "230107" },
                        { label: "Pocollay", code: "230108" },
                        { label: "Sama", code: "230109" }
                    ]
                }
            }
        },
        ancash: {
            label: "Áncash",
            code: "02",
            provincias: {
                huaraz: {
                    label: "Huaraz",
                    code: "0201",
                    distritos: ["Huaraz (Cercado)", "Cochabamba", "Colcabamba", "Huanchay", "Independencia", "Jangas", "La Libertad", "Olleros", "Pampas Grande", "Pariacoto", "Pira", "Tarica"],
                    distritosWithUbigeo: [
                        { label: "Huaraz (Cercado)", code: "020101" },
                        { label: "Cochabamba", code: "020102" },
                        { label: "Colcabamba", code: "020103" },
                        { label: "Huanchay", code: "020104" },
                        { label: "Independencia", code: "020105" },
                        { label: "Jangas", code: "020106" },
                        { label: "La Libertad", code: "020107" },
                        { label: "Olleros", code: "020108" },
                        { label: "Pampas Grande", code: "020109" },
                        { label: "Pariacoto", code: "020110" },
                        { label: "Pira", code: "020111" },
                        { label: "Tarica", code: "020112" }
                    ]
                },
                santa: {
                    label: "Santa",
                    code: "0218",
                    distritos: ["Chimbote", "Coishco", "Macate", "Moro", "Nepeña", "Nuevo Chimbote", "Samanco", "Santa"],
                    distritosWithUbigeo: [
                        { label: "Chimbote", code: "021801" },
                        { label: "Coishco", code: "021802" },
                        { label: "Macate", code: "021803" },
                        { label: "Moro", code: "021804" },
                        { label: "Nepeña", code: "021805" },
                        { label: "Nuevo Chimbote", code: "021809" },
                        { label: "Samanco", code: "021807" },
                        { label: "Santa", code: "021808" }
                    ]
                }
            }
        },
        cajamarca: {
            label: "Cajamarca",
            code: "06",
            provincias: {
                cajamarca_prov: {
                    label: "Cajamarca",
                    code: "0601",
                    distritos: ["Cajamarca (Cercado)", "Asunción", "Chetilla", "Cospán", "Encañada", "Jesús", "Llacanora", "Los Baños del Inca", "Magdalena", "Matara", "Namora", "San Juan"],
                    distritosWithUbigeo: [
                        { label: "Cajamarca (Cercado)", code: "060101" },
                        { label: "Asunción", code: "060102" },
                        { label: "Chetilla", code: "060103" },
                        { label: "Cospán", code: "060104" },
                        { label: "Encañada", code: "060105" },
                        { label: "Jesús", code: "060106" },
                        { label: "Llacanora", code: "060107" },
                        { label: "Los Baños del Inca", code: "060108" },
                        { label: "Magdalena", code: "060109" },
                        { label: "Matara", code: "060110" },
                        { label: "Namora", code: "060111" },
                        { label: "San Juan", code: "060112" }
                    ]
                },
                jaen: {
                    label: "Jaén",
                    code: "0608",
                    distritos: ["Jaén", "Bellavista", "Chontali", "Colasay", "Huabal", "Las Pirias", "Pomahuaca", "Pucará", "Sallique", "San Felipe", "San José del Alto", "Santa Rosa"],
                    distritosWithUbigeo: [
                        { label: "Jaén", code: "060801" },
                        { label: "Bellavista", code: "060802" },
                        { label: "Chontali", code: "060803" },
                        { label: "Colasay", code: "060804" },
                        { label: "Huabal", code: "060805" },
                        { label: "Las Pirias", code: "060806" },
                        { label: "Pomahuaca", code: "060807" },
                        { label: "Pucará", code: "060808" },
                        { label: "Sallique", code: "060809" },
                        { label: "San Felipe", code: "060810" },
                        { label: "San José del Alto", code: "060811" },
                        { label: "Santa Rosa", code: "060812" }
                    ]
                }
            }
        },
        loreto: {
            label: "Loreto",
            code: "16",
            provincias: {
                maynas: {
                    label: "Maynas",
                    code: "1601",
                    distritos: ["Iquitos", "Alto Nanay", "Belén", "Fernando Lores", "Indiana", "Las Amazonas", "Mazán", "Napo", "Punchana", "San Juan Bautista", "Torres Causana"],
                    distritosWithUbigeo: [
                        { label: "Iquitos", code: "160101" },
                        { label: "Alto Nanay", code: "160102" },
                        { label: "Belén", code: "160112" },
                        { label: "Fernando Lores", code: "160103" },
                        { label: "Indiana", code: "160104" },
                        { label: "Las Amazonas", code: "160105" },
                        { label: "Mazán", code: "160106" },
                        { label: "Napo", code: "160107" },
                        { label: "Punchana", code: "160108" },
                        { label: "San Juan Bautista", code: "160113" },
                        { label: "Torres Causana", code: "160110" }
                    ]
                }
            }
        },
        puno: {
            label: "Puno",
            code: "21",
            provincias: {
                puno_prov: {
                    label: "Puno",
                    code: "2101",
                    distritos: ["Puno (Cercado)", "Acora", "Amantaní", "Atuncolla", "Capachica", "Chucuito", "Coata", "Huata", "Mañazo", "Paucarcolla", "Pichacani", "Platería", "San Antonio", "Tiquillaca", "Vilque"],
                    distritosWithUbigeo: [
                        { label: "Puno (Cercado)", code: "210101" },
                        { label: "Acora", code: "210102" },
                        { label: "Amantaní", code: "210103" },
                        { label: "Atuncolla", code: "210104" },
                        { label: "Capachica", code: "210105" },
                        { label: "Chucuito", code: "210106" },
                        { label: "Coata", code: "210107" },
                        { label: "Huata", code: "210108" },
                        { label: "Mañazo", code: "210109" },
                        { label: "Paucarcolla", code: "210110" },
                        { label: "Pichacani", code: "210111" },
                        { label: "Platería", code: "210115" },
                        { label: "San Antonio", code: "210112" },
                        { label: "Tiquillaca", code: "210113" },
                        { label: "Vilque", code: "210114" }
                    ]
                },
                san_roman: {
                    label: "San Román",
                    code: "2111",
                    distritos: ["Juliaca", "Cabana", "Cabanillas", "Caracoto"],
                    distritosWithUbigeo: [
                        { label: "Juliaca", code: "211101" },
                        { label: "Cabana", code: "211102" },
                        { label: "Cabanillas", code: "211103" },
                        { label: "Caracoto", code: "211104" }
                    ]
                }
            }
        },
        amazonas: {
            label: "Amazonas",
            code: "01",
            provincias: {
                chachapoyas: {
                    label: "Chachapoyas",
                    code: "0101",
                    distritos: ["Chachapoyas (Cercado)", "Asunción", "Balsas", "Cheto", "Chiliquín", "Chuquibamba", "Granada", "Huancas", "La Jalca", "Leimebamba", "Levanto", "Magdalena", "Mariscal Castilla", "Molinopampa", "Montevideo", "Olleros", "Quinjalca", "San Francisco de Daguas", "San Isidro de Maino", "Soloco", "Sonche"],
                    distritosWithUbigeo: [
                        { label: "Chachapoyas (Cercado)", code: "010101" },
                        { label: "Asunción", code: "010102" },
                        { label: "Balsas", code: "010103" },
                        { label: "Cheto", code: "010104" },
                        { label: "Chiliquín", code: "010105" },
                        { label: "Chuquibamba", code: "010106" },
                        { label: "Granada", code: "010107" },
                        { label: "Huancas", code: "010108" },
                        { label: "La Jalca", code: "010109" },
                        { label: "Leimebamba", code: "010110" },
                        { label: "Levanto", code: "010111" },
                        { label: "Magdalena", code: "010112" },
                        { label: "Mariscal Castilla", code: "010113" },
                        { label: "Molinopampa", code: "010114" },
                        { label: "Montevideo", code: "010115" },
                        { label: "Olleros", code: "010116" },
                        { label: "Quinjalca", code: "010117" },
                        { label: "San Francisco de Daguas", code: "010118" },
                        { label: "San Isidro de Maino", code: "010119" },
                        { label: "Soloco", code: "010120" },
                        { label: "Sonche", code: "010121" }
                    ]
                }
            }
        },
        san_martin: {
            label: "San Martín",
            code: "22",
            provincias: {
                san_martin_prov: {
                    label: "San Martín",
                    code: "2209",
                    distritos: ["Tarapoto", "Alberto Leveau", "Cacatachi", "Chazuta", "Chipurana", "El Porvenir", "Huimbayoc", "Juan Guerra", "La Banda de Shilcayo", "Morales", "Papaplaya", "San Antonio", "Sauce", "Shapaja"],
                    distritosWithUbigeo: [
                        { label: "Tarapoto", code: "220901" },
                        { label: "Alberto Leveau", code: "220902" },
                        { label: "Cacatachi", code: "220903" },
                        { label: "Chazuta", code: "220904" },
                        { label: "Chipurana", code: "220905" },
                        { label: "El Porvenir", code: "220906" },
                        { label: "Huimbayoc", code: "220907" },
                        { label: "Juan Guerra", code: "220908" },
                        { label: "La Banda de Shilcayo", code: "220909" },
                        { label: "Morales", code: "220910" },
                        { label: "Papaplaya", code: "220911" },
                        { label: "San Antonio", code: "220912" },
                        { label: "Sauce", code: "220913" },
                        { label: "Shapaja", code: "220914" }
                    ]
                },
                moyobamba: {
                    label: "Moyobamba",
                    code: "2201",
                    distritos: ["Moyobamba", "Calzada", "Habana", "Jepelacio", "Soritor", "Yantalo"],
                    distritosWithUbigeo: [
                        { label: "Moyobamba", code: "220101" },
                        { label: "Calzada", code: "220102" },
                        { label: "Habana", code: "220103" },
                        { label: "Jepelacio", code: "220104" },
                        { label: "Soritor", code: "220105" },
                        { label: "Yantalo", code: "220106" }
                    ]
                }
            }
        },
        ucayali: {
            label: "Ucayali",
            code: "25",
            provincias: {
                coronel_portillo: {
                    label: "Coronel Portillo",
                    code: "2501",
                    distritos: ["Callería", "Campoverde", "Iparía", "Manantay", "Masisea", "Nueva Requena", "Yarinacocha"],
                    distritosWithUbigeo: [
                        { label: "Callería", code: "250101" },
                        { label: "Campoverde", code: "250102" },
                        { label: "Iparía", code: "250103" },
                        { label: "Manantay", code: "250107" },
                        { label: "Masisea", code: "250104" },
                        { label: "Nueva Requena", code: "250105" },
                        { label: "Yarinacocha", code: "250106" }
                    ]
                }
            }
        },
        huanuco: {
            label: "Huánuco",
            code: "10",
            provincias: {
                huanuco_prov: {
                    label: "Huánuco",
                    code: "1001",
                    distritos: ["Huánuco (Cercado)", "Amarilis", "Chinchao", "Churubamba", "Margos", "Pillco Marca", "Quisqui", "San Francisco de Cayrán", "San Pedro de Chaulán", "Santa María del Valle", "Yarumayo"],
                    distritosWithUbigeo: [
                        { label: "Huánuco (Cercado)", code: "100101" },
                        { label: "Amarilis", code: "100111" },
                        { label: "Chinchao", code: "100102" },
                        { label: "Churubamba", code: "100103" },
                        { label: "Margos", code: "100104" },
                        { label: "Pillco Marca", code: "100113" },
                        { label: "Quisqui", code: "100105" },
                        { label: "San Francisco de Cayrán", code: "100106" },
                        { label: "San Pedro de Chaulán", code: "100107" },
                        { label: "Santa María del Valle", code: "100108" },
                        { label: "Yarumayo", code: "100110" }
                    ]
                }
            }
        },
        madre_de_dios: {
            label: "Madre de Dios",
            code: "17",
            provincias: {
                tambopata: {
                    label: "Tambopata",
                    code: "1701",
                    distritos: ["Tambopata", "Inambari", "Las Piedras", "Laberinto"],
                    distritosWithUbigeo: [
                        { label: "Tambopata", code: "170101" },
                        { label: "Inambari", code: "170102" },
                        { label: "Las Piedras", code: "170103" },
                        { label: "Laberinto", code: "170104" }
                    ]
                }
            }
        },
        ayacucho: {
            label: "Ayacucho",
            code: "05",
            provincias: {
                huamanga: {
                    label: "Huamanga",
                    code: "0501",
                    distritos: ["Ayacucho (Cercado)", "Acocro", "Acos Vinchos", "Carmen Alto", "Chiara", "Jesús Nazareno", "Ocros", "Pacaycasa", "Quinua", "San José de Ticllas", "San Juan Bautista", "Santiago de Pischa", "Socos", "Tambillo", "Vinchos"],
                    distritosWithUbigeo: [
                        { label: "Ayacucho (Cercado)", code: "050101" },
                        { label: "Acocro", code: "050102" },
                        { label: "Acos Vinchos", code: "050103" },
                        { label: "Carmen Alto", code: "050104" },
                        { label: "Chiara", code: "050105" },
                        { label: "Jesús Nazareno", code: "050111" },
                        { label: "Ocros", code: "050106" },
                        { label: "Pacaycasa", code: "050107" },
                        { label: "Quinua", code: "050108" },
                        { label: "San José de Ticllas", code: "050109" },
                        { label: "San Juan Bautista", code: "050110" },
                        { label: "Santiago de Pischa", code: "050112" },
                        { label: "Socos", code: "050113" },
                        { label: "Tambillo", code: "050114" },
                        { label: "Vinchos", code: "050115" }
                    ]
                }
            }
        },
        apurimac: {
            label: "Apurímac",
            code: "03",
            provincias: {
                abancay: {
                    label: "Abancay",
                    code: "0301",
                    distritos: ["Abancay (Cercado)", "Chacoche", "Circa", "Curahuasi", "Huanipaca", "Lambrama", "Pichirhua", "San Pedro de Cachora", "Tamburco"],
                    distritosWithUbigeo: [
                        { label: "Abancay (Cercado)", code: "030101" },
                        { label: "Chacoche", code: "030102" },
                        { label: "Circa", code: "030103" },
                        { label: "Curahuasi", code: "030104" },
                        { label: "Huanipaca", code: "030105" },
                        { label: "Lambrama", code: "030106" },
                        { label: "Pichirhua", code: "030107" },
                        { label: "San Pedro de Cachora", code: "030108" },
                        { label: "Tamburco", code: "030109" }
                    ]
                }
            }
        },
        moquegua: {
            label: "Moquegua",
            code: "18",
            provincias: {
                mariscal_nieto: {
                    label: "Mariscal Nieto",
                    code: "1801",
                    distritos: ["Moquegua", "Carumas", "Cuchumbaya", "Samegua", "San Cristóbal", "Torata"],
                    distritosWithUbigeo: [
                        { label: "Moquegua", code: "180101" },
                        { label: "Carumas", code: "180102" },
                        { label: "Cuchumbaya", code: "180103" },
                        { label: "Samegua", code: "180104" },
                        { label: "San Cristóbal", code: "180105" },
                        { label: "Torata", code: "180106" }
                    ]
                }
            }
        },
        tumbes: {
            label: "Tumbes",
            code: "24",
            provincias: {
                tumbes_prov: {
                    label: "Tumbes",
                    code: "2401",
                    distritos: ["Tumbes (Cercado)", "Corrales", "La Cruz", "Pampas de Hospital", "San Jacinto", "San Juan de la Virgen"],
                    distritosWithUbigeo: [
                        { label: "Tumbes (Cercado)", code: "240101" },
                        { label: "Corrales", code: "240102" },
                        { label: "La Cruz", code: "240103" },
                        { label: "Pampas de Hospital", code: "240104" },
                        { label: "San Jacinto", code: "240105" },
                        { label: "San Juan de la Virgen", code: "240106" }
                    ]
                }
            }
        },
        pasco: {
            label: "Pasco",
            code: "19",
            provincias: {
                pasco_prov: {
                    label: "Pasco",
                    code: "1901",
                    distritos: ["Chaupimarca", "Huachón", "Huariaca", "Huayllay", "Ninacaca", "Pallanchacra", "Paucartambo", "San Francisco de Asís de Yarusyacán", "Simón Bolívar", "Ticlacayán", "Tinyahuarco", "Vicco", "Yanacancha"],
                    distritosWithUbigeo: [
                        { label: "Chaupimarca", code: "190101" },
                        { label: "Huachón", code: "190102" },
                        { label: "Huariaca", code: "190103" },
                        { label: "Huayllay", code: "190104" },
                        { label: "Ninacaca", code: "190105" },
                        { label: "Pallanchacra", code: "190106" },
                        { label: "Paucartambo", code: "190107" },
                        { label: "San Francisco de Asís de Yarusyacán", code: "190108" },
                        { label: "Simón Bolívar", code: "190109" },
                        { label: "Ticlacayán", code: "190110" },
                        { label: "Tinyahuarco", code: "190111" },
                        { label: "Vicco", code: "190112" },
                        { label: "Yanacancha", code: "190113" }
                    ]
                }
            }
        },
        huancavelica: {
            label: "Huancavelica",
            code: "09",
            provincias: {
                huancavelica_prov: {
                    label: "Huancavelica",
                    code: "0901",
                    distritos: ["Huancavelica (Cercado)", "Acobambilla", "Acoria", "Conayca", "Cuenca", "Huachocolpa", "Huayllahuara", "Izcuchaca", "Laria", "Manta", "Mariscal Cáceres", "Moya", "Nuevo Occoro", "Palca", "Pilchaca", "Vilca", "Yauli"],
                    distritosWithUbigeo: [
                        { label: "Huancavelica (Cercado)", code: "090101" },
                        { label: "Acobambilla", code: "090102" },
                        { label: "Acoria", code: "090103" },
                        { label: "Conayca", code: "090104" },
                        { label: "Cuenca", code: "090105" },
                        { label: "Huachocolpa", code: "090106" },
                        { label: "Huayllahuara", code: "090107" },
                        { label: "Izcuchaca", code: "090108" },
                        { label: "Laria", code: "090109" },
                        { label: "Manta", code: "090110" },
                        { label: "Mariscal Cáceres", code: "090111" },
                        { label: "Moya", code: "090112" },
                        { label: "Nuevo Occoro", code: "090113" },
                        { label: "Palca", code: "090114" },
                        { label: "Pilchaca", code: "090115" },
                        { label: "Vilca", code: "090116" },
                        { label: "Yauli", code: "090117" }
                    ]
                }
            }
        },
    }
}
