(() => {
 'use strict';
 // Generated from the same pricing reference as the public product menu.
 const productPrices = {"dynamic": {"starting": "Dès $0.50/GB", "region": "Selon le forfait"}, "static": {"starting": "Dès $6.00/IP", "region": "Plusieurs pays et régions"}, "mobile": {"starting": "Dès $1.00/GB", "region": "Selon le forfait"}, "datacenter": {"starting": "Dès $0.55/IP", "region": "Plusieurs pays et régions"}, "static-daily": {"starting": "Dès $0.18/IP", "region": "Selon le forfait"}, "live": {"starting": "Dès $36.00/IP", "region": "Plusieurs pays et régions"}, "unlimited": {"starting": "Dès $15.00/h", "region": "Selon le forfait"}, "short": {"starting": "Dès $0.02/IP", "region": "Selon le forfait"}, "ai": {"starting": "Dès $9.00/IP", "region": "États-Unis-Route optimisée pour l’IA"}};
 let products = [
  {
    "id": "dynamic",
    "name": "Proxys résidentiels rotatifs",
    "eyebrow": "ROTATING RESIDENTIAL",
    "description": "Changez d’IP résidentielle selon vos règles pour accéder aux données depuis différentes connexions.",
    "plans": [
      {
        "id": "5g-resi",
        "label": "",
        "quantity": "5 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 8.0,
        "unit": "$1.60/GB",
        "soldOut": false
      },
      {
        "id": "20g-resi",
        "label": "",
        "quantity": "20 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 26.0,
        "unit": "$1.30/GB",
        "soldOut": false
      },
      {
        "id": "80g-resi",
        "label": "",
        "quantity": "80 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 80.0,
        "unit": "$1.00/GB",
        "soldOut": false
      },
      {
        "id": "300g-resi",
        "label": "",
        "quantity": "300 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 240.0,
        "unit": "$0.80/GB",
        "soldOut": false
      },
      {
        "id": "1000g-resi",
        "label": "",
        "quantity": "1000 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 650.0,
        "unit": "$0.65/GB",
        "soldOut": false
      },
      {
        "id": "3000g-resi",
        "label": "",
        "quantity": "3000 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 1650.0,
        "unit": "$0.55/GB",
        "soldOut": false
      },
      {
        "id": "10000g-resi",
        "label": "",
        "quantity": "10000 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 5000.0,
        "unit": "$0.50/GB",
        "soldOut": false
      }
    ]
  },
  {
    "id": "mobile",
    "name": "Proxys mobiles résidentiels rotatifs",
    "eyebrow": "ROTATING MOBILE RESIDENTIAL",
    "description": "Vérifiez le rendu des pages et testez vos applications sur un réseau mobile.",
    "plans": [
      {
        "id": "3g-mobile",
        "label": "",
        "quantity": "3 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 9.6,
        "unit": "$3.20/GB",
        "soldOut": false
      },
      {
        "id": "10g-mobile",
        "label": "",
        "quantity": "10 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 26.0,
        "unit": "$2.60/GB",
        "soldOut": false
      },
      {
        "id": "30g-mobile",
        "label": "",
        "quantity": "30 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 60.0,
        "unit": "$2.00/GB",
        "soldOut": false
      },
      {
        "id": "100g-mobile",
        "label": "",
        "quantity": "100 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 160.0,
        "unit": "$1.60/GB",
        "soldOut": false
      },
      {
        "id": "300g-mobile",
        "label": "",
        "quantity": "300 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 390.0,
        "unit": "$1.30/GB",
        "soldOut": false
      },
      {
        "id": "1000g-mobile",
        "label": "",
        "quantity": "1000 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 1100.0,
        "unit": "$1.10/GB",
        "soldOut": false
      },
      {
        "id": "3000g-mobile",
        "label": "",
        "quantity": "3000 GB",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 3000.0,
        "unit": "$1.00/GB",
        "soldOut": false
      }
    ]
  },
  {
    "id": "static",
    "name": "Proxys résidentiels fixes",
    "eyebrow": "STATIC RESIDENTIAL",
    "description": "Conservez la même IP résidentielle pour les tâches qui nécessitent une session continue.",
    "plans": [
      {
        "id": "auqu3060",
        "label": "Australia-Queensland",
        "countryCode": "AU",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Australia",
        "area": "Océanie",
        "durationOrder": 720,
        "total": 6.0,
        "unit": "$6.00/IP",
        "soldOut": false
      },
      {
        "id": "usml3070",
        "label": "United States-Maryland",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 6.0,
        "unit": "$6.00/IP",
        "soldOut": false
      },
      {
        "id": "usva3060",
        "label": "United States-Virginia",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 6.0,
        "unit": "$6.00/IP",
        "soldOut": false
      },
      {
        "id": "ashanoi3060",
        "label": "Vietnam-Hanoi",
        "countryCode": "VN",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "ashk3060",
        "label": "China-Hong Kong",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "cano3070",
        "label": "Canada-Ontario",
        "countryCode": "CA",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "euhesse3060",
        "label": "Germany-Hesse",
        "countryCode": "DE",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "eulodon3060",
        "label": "United Kingdom-London",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "eumadrid3060",
        "label": "Spain-Madrid",
        "countryCode": "ES",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "eupr3060",
        "label": "France-Paris",
        "countryCode": "FR",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "itlom3060",
        "label": "Italy-Lombardia",
        "countryCode": "IT",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "jpnew3070",
        "label": "Japan-Tokyo",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "usca3060",
        "label": "United States-California",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "usin3060",
        "label": "United States-Washington",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "usnew3070",
        "label": "United States-NewIPS",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "usnewny3070",
        "label": "United States-New York",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "uste3060",
        "label": "United States-Texas",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": false
      },
      {
        "id": "asidja3070",
        "label": "Indonesia-Jakarta",
        "countryCode": "ID",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 8.0,
        "unit": "$8.00/IP",
        "soldOut": false
      },
      {
        "id": "asph30800",
        "label": "Philippines-Manila",
        "countryCode": "PH",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 8.0,
        "unit": "$8.00/IP",
        "soldOut": false
      },
      {
        "id": "ruspb30800",
        "label": "Russia-Saint Petersburg",
        "countryCode": "RU",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 8.0,
        "unit": "$8.00/IP",
        "soldOut": false
      },
      {
        "id": "assg3060",
        "label": "Singapour",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "astw3060",
        "label": "China-Tai Wan",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "krsejong3070",
        "label": "Korea-SEJONG Operator",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "krsl3070",
        "label": "Korea-Seoul",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "mx3090",
        "label": "Mexico-Mexico",
        "countryCode": "MX",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "ngab30",
        "label": "Nigeria-Abuja",
        "countryCode": "NG",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Afrique",
        "area": "Afrique",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "sari3070",
        "label": "Saudi Arabia-Riyadh",
        "countryCode": "SA",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "asmykl30110",
        "label": "Malaysia-Kuala Lumpur",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 11.0,
        "unit": "$11.00/IP",
        "soldOut": false
      },
      {
        "id": "asthmg30110",
        "label": "Thailand-Bangkok",
        "countryCode": "TH",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 11.0,
        "unit": "$11.00/IP",
        "soldOut": false
      },
      {
        "id": "auqu601140",
        "label": "Australia-Queensland",
        "countryCode": "AU",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Australia",
        "area": "Océanie",
        "durationOrder": 1440,
        "total": 11.4,
        "unit": "$11.40/IP",
        "soldOut": false
      },
      {
        "id": "usml601330",
        "label": "United States-Maryland",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 11.4,
        "unit": "$11.40/IP",
        "soldOut": false
      },
      {
        "id": "usva601140",
        "label": "United States-Virginia",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 11.4,
        "unit": "$11.40/IP",
        "soldOut": false
      },
      {
        "id": "ashanoi601140",
        "label": "Vietnam-Hanoi",
        "countryCode": "VN",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "ashk601140",
        "label": "China-Hong Kong",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "cano601330",
        "label": "Canada-Ontario",
        "countryCode": "CA",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "euhesse601140",
        "label": "Germany-Hesse",
        "countryCode": "DE",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "eulodon601140",
        "label": "United Kingdom-London",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "eumadrid601140",
        "label": "Spain-Madrid",
        "countryCode": "ES",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "eupr601140",
        "label": "France-Paris",
        "countryCode": "FR",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "itlom601140",
        "label": "Italy-Lombardia",
        "countryCode": "IT",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "jpnew601330",
        "label": "Japan-Tokyo",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "usca601140",
        "label": "United States-California",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "usin601140",
        "label": "United States-Washington",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "usnew601330",
        "label": "United States-NewIPS",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "usnewny601330",
        "label": "United States-New York",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "uste601140",
        "label": "United States-Texas",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": false
      },
      {
        "id": "asidja601330",
        "label": "Indonesia-Jakarta",
        "countryCode": "ID",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 15.2,
        "unit": "$15.20/IP",
        "soldOut": false
      },
      {
        "id": "asph601520",
        "label": "Philippines-Manila",
        "countryCode": "PH",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 15.2,
        "unit": "$15.20/IP",
        "soldOut": false
      },
      {
        "id": "ruspb60152",
        "label": "Russia-Saint Petersburg",
        "countryCode": "RU",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 15.2,
        "unit": "$15.20/IP",
        "soldOut": false
      },
      {
        "id": "assg601140",
        "label": "Singapour",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "astw601140",
        "label": "China-Tai Wan",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "krsejong601330",
        "label": "Korea-SEJONG Operator",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "krsl601330",
        "label": "Korea-Seoul",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "mx60171",
        "label": "Mexico-Mexico",
        "countryCode": "MX",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "ngab60",
        "label": "Nigeria-Abuja",
        "countryCode": "NG",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Afrique",
        "area": "Afrique",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "sari601330",
        "label": "Saudi Arabia-Riyadh",
        "countryCode": "SA",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "astwchunghwa3060",
        "label": "Tai Wan-ChungHwa Operator",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 19.0,
        "unit": "$19.00/IP",
        "soldOut": false
      },
      {
        "id": "asmykl60209",
        "label": "Malaysia-Kuala Lumpur",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 20.9,
        "unit": "$20.90/IP",
        "soldOut": false
      },
      {
        "id": "asthmg60209",
        "label": "Thailand-Bangkok",
        "countryCode": "TH",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 20.9,
        "unit": "$20.90/IP",
        "soldOut": false
      },
      {
        "id": "auqu12022320",
        "label": "Australia-Queensland",
        "countryCode": "AU",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Australia",
        "area": "Océanie",
        "durationOrder": 2880,
        "total": 22.32,
        "unit": "$22.32/IP",
        "soldOut": false
      },
      {
        "id": "usml1202604",
        "label": "United States-Maryland",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 22.32,
        "unit": "$22.32/IP",
        "soldOut": false
      },
      {
        "id": "usva12022320",
        "label": "United States-Virginia",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 22.32,
        "unit": "$22.32/IP",
        "soldOut": false
      },
      {
        "id": "ashanoi12022320",
        "label": "Vietnam-Hanoi",
        "countryCode": "VN",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "ashk12022320",
        "label": "China-Hong Kong",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "cano1202604",
        "label": "Canada-Ontario",
        "countryCode": "CA",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "euhesse12022320",
        "label": "Germany-Hesse",
        "countryCode": "DE",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "eulodon12022320",
        "label": "United Kingdom-London",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "eumadrid12022320",
        "label": "Spain-Madrid",
        "countryCode": "ES",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "eupr12022320",
        "label": "France-Paris",
        "countryCode": "FR",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "itlom12022320",
        "label": "Italy-Lombardia",
        "countryCode": "IT",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "jpnew1202604",
        "label": "Japan-Tokyo",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "usca12022320",
        "label": "United States-California",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "usin12022320",
        "label": "United States-Washington",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "usnew1202604",
        "label": "United States-NewIPS",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "usnewny1202604",
        "label": "United States-New York",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "uste12022320",
        "label": "United States-Texas",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": false
      },
      {
        "id": "asidja1202604",
        "label": "Indonesia-Jakarta",
        "countryCode": "ID",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 29.76,
        "unit": "$29.76/IP",
        "soldOut": false
      },
      {
        "id": "asph1202976",
        "label": "Philippines-Manila",
        "countryCode": "PH",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 29.76,
        "unit": "$29.76/IP",
        "soldOut": false
      },
      {
        "id": "ruspb1202976",
        "label": "Russia-Saint Petersburg",
        "countryCode": "RU",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 29.76,
        "unit": "$29.76/IP",
        "soldOut": false
      },
      {
        "id": "assg12022320",
        "label": "Singapour",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "astw12022320",
        "label": "China-Tai Wan",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "krsejong1202604",
        "label": "Korea-SEJONG Operator",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "krsl1202604",
        "label": "Korea-Seoul",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "mx1203348",
        "label": "Mexico-Mexico",
        "countryCode": "MX",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "ngab120",
        "label": "Nigeria-Abuja",
        "countryCode": "NG",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Afrique",
        "area": "Afrique",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "sari1202604",
        "label": "Saudi Arabia-Riyadh",
        "countryCode": "SA",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "astwchunghwa601140",
        "label": "Tai Wan-ChungHwa Operator",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 36.1,
        "unit": "$36.10/IP",
        "soldOut": false
      },
      {
        "id": "asmykl120409",
        "label": "Malaysia-Kuala Lumpur",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 40.9,
        "unit": "$40.90/IP",
        "soldOut": false
      },
      {
        "id": "asthmg120409",
        "label": "Thailand-Bangkok",
        "countryCode": "TH",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 40.9,
        "unit": "$40.90/IP",
        "soldOut": false
      },
      {
        "id": "auqu3606480",
        "label": "Australia-Queensland",
        "countryCode": "AU",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Australia",
        "area": "Océanie",
        "durationOrder": 8640,
        "total": 64.8,
        "unit": "$64.80/IP",
        "soldOut": false
      },
      {
        "id": "usml3607560",
        "label": "United States-Maryland",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 64.8,
        "unit": "$64.80/IP",
        "soldOut": false
      },
      {
        "id": "usva3606480",
        "label": "United States-Virginia",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 64.8,
        "unit": "$64.80/IP",
        "soldOut": false
      },
      {
        "id": "astwchunghwa12022320",
        "label": "Tai Wan-ChungHwa Operator",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 70.68,
        "unit": "$70.68/IP",
        "soldOut": false
      },
      {
        "id": "ashanoi3606480",
        "label": "Vietnam-Hanoi",
        "countryCode": "VN",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "ashk3606480",
        "label": "China-Hong Kong",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "cano3607560",
        "label": "Canada-Ontario",
        "countryCode": "CA",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "euhesse3606480",
        "label": "Germany-Hesse",
        "countryCode": "DE",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "eulodon3606480",
        "label": "United Kingdom-London",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "eumadrid3606480",
        "label": "Spain-Madrid",
        "countryCode": "ES",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "eupr3606480",
        "label": "France-Paris",
        "countryCode": "FR",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "itlom3606480",
        "label": "Italy-Lombardia",
        "countryCode": "IT",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "jpnew3607560",
        "label": "Japan-Tokyo",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "usca3606480",
        "label": "United States-California",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "usin3606480",
        "label": "United States-Washington",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "usnew3607560",
        "label": "United States-NewIPS",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "usnewny3607560",
        "label": "United States-New York",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "uste3606480",
        "label": "United States-Texas",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": false
      },
      {
        "id": "asidja3607560",
        "label": "Indonesia-Jakarta",
        "countryCode": "ID",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 86.4,
        "unit": "$86.40/IP",
        "soldOut": false
      },
      {
        "id": "asph3608640",
        "label": "Philippines-Manila",
        "countryCode": "PH",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 86.4,
        "unit": "$86.40/IP",
        "soldOut": false
      },
      {
        "id": "ruspb3608640",
        "label": "Russia-Saint Petersburg",
        "countryCode": "RU",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 86.4,
        "unit": "$86.40/IP",
        "soldOut": false
      },
      {
        "id": "assg3606480",
        "label": "Singapour",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "astw3606480",
        "label": "China-Tai Wan",
        "countryCode": "CN",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "krsejong3607560",
        "label": "Korea-SEJONG Operator",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "krsl3607560",
        "label": "Korea-Seoul",
        "countryCode": "KR",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "mx360972",
        "label": "Mexico-Mexico",
        "countryCode": "MX",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "ngab360",
        "label": "Nigeria-Abuja",
        "countryCode": "NG",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Afrique",
        "area": "Afrique",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "sari3607560",
        "label": "Saudi Arabia-Riyadh",
        "countryCode": "SA",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      },
      {
        "id": "asmykl3601188",
        "label": "Malaysia-Kuala Lumpur",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 118.8,
        "unit": "$118.80/IP",
        "soldOut": false
      },
      {
        "id": "asthmg3601188",
        "label": "Thailand-Bangkok",
        "countryCode": "TH",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 118.8,
        "unit": "$118.80/IP",
        "soldOut": false
      },
      {
        "id": "astwchunghwa3606480",
        "label": "Tai Wan-ChungHwa Operator",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 205.2,
        "unit": "$205.20/IP",
        "soldOut": false
      },
      {
        "id": "brrj3060",
        "label": "Brazil-Rj",
        "countryCode": "BR",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 7.0,
        "unit": "$7.00/IP",
        "soldOut": true
      },
      {
        "id": "usverzion3090",
        "label": "United States-Verizon Operator",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 10.0,
        "unit": "$10.00/IP",
        "soldOut": true
      },
      {
        "id": "brrj601140",
        "label": "Brazil-Rj",
        "countryCode": "BR",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 13.3,
        "unit": "$13.30/IP",
        "soldOut": true
      },
      {
        "id": "usverzion601710",
        "label": "United States-Verizon Operator",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 19.0,
        "unit": "$19.00/IP",
        "soldOut": true
      },
      {
        "id": "brrj12022320",
        "label": "Brazil-Rj",
        "countryCode": "BR",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 26.04,
        "unit": "$26.04/IP",
        "soldOut": true
      },
      {
        "id": "usverzion1203348",
        "label": "United States-Verizon Operator",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 37.2,
        "unit": "$37.20/IP",
        "soldOut": true
      },
      {
        "id": "brrj3606480",
        "label": "Brazil-Rj",
        "countryCode": "BR",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 75.6,
        "unit": "$75.60/IP",
        "soldOut": true
      },
      {
        "id": "usverzion3609720",
        "label": "United States-Verizon Operator",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 108.0,
        "unit": "$108.00/IP",
        "soldOut": true
      }
    ]
  },
  {
    "id": "ai",
    "name": "Ligne dédiée à l’IA",
    "eyebrow": "AI DEDICATED LINE",
    "description": "Accès réseau aux applications d’IA et aux API de modèles.",
    "plans": [
      {
        "id": "usgemini30900",
        "label": "États-Unis-Route optimisée pour l’IA",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 9.0,
        "unit": "$9.00/IP",
        "soldOut": false
      },
      {
        "id": "usgemini601710",
        "label": "États-Unis-Route optimisée pour l’IA",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 17.1,
        "unit": "$17.10/IP",
        "soldOut": false
      },
      {
        "id": "usgemini1203348",
        "label": "États-Unis-Route optimisée pour l’IA",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 33.48,
        "unit": "$33.48/IP",
        "soldOut": false
      },
      {
        "id": "usgemin3609720",
        "label": "États-Unis-Route optimisée pour l’IA",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 97.2,
        "unit": "$97.20/IP",
        "soldOut": false
      }
    ]
  },
  {
    "id": "live",
    "name": "Ligne dédiée au streaming",
    "eyebrow": "LIVE CONNECTION",
    "description": "Des forfaits IP pour la diffusion en direct, selon la région et la durée.",
    "plans": [
      {
        "id": "jplive30",
        "label": "Japan-Live",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 36.0,
        "unit": "$36.00/IP",
        "soldOut": false
      },
      {
        "id": "mylive30",
        "label": "Malaysia-Live",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 36.0,
        "unit": "$36.00/IP",
        "soldOut": false
      },
      {
        "id": "sglive30",
        "label": "Singapore-Live",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 36.0,
        "unit": "$36.00/IP",
        "soldOut": false
      },
      {
        "id": "twlivechunghwa30",
        "label": "Tai Wan-ChungHwa Operator Live",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 36.0,
        "unit": "$36.00/IP",
        "soldOut": false
      },
      {
        "id": "uklive30",
        "label": "United Kingdom-Live",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 36.0,
        "unit": "$36.00/IP",
        "soldOut": false
      },
      {
        "id": "uslive30",
        "label": "United States-Live",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 36.0,
        "unit": "$36.00/IP",
        "soldOut": false
      },
      {
        "id": "jplive60",
        "label": "Japan-Live",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 68.0,
        "unit": "$68.00/IP",
        "soldOut": false
      },
      {
        "id": "mylive60",
        "label": "Malaysia-Live",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 68.0,
        "unit": "$68.00/IP",
        "soldOut": false
      },
      {
        "id": "sglive60",
        "label": "Singapore-Live",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 68.0,
        "unit": "$68.00/IP",
        "soldOut": false
      },
      {
        "id": "twlivechunghwa60",
        "label": "Tai Wan-ChungHwa Operator Live",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 1440,
        "total": 68.0,
        "unit": "$68.00/IP",
        "soldOut": false
      },
      {
        "id": "uklive60",
        "label": "United Kingdom-Live",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 1440,
        "total": 68.0,
        "unit": "$68.00/IP",
        "soldOut": false
      },
      {
        "id": "uslive60",
        "label": "United States-Live",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "60 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 1440,
        "total": 68.0,
        "unit": "$68.00/IP",
        "soldOut": false
      },
      {
        "id": "jplive120",
        "label": "Japan-Live",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 134.0,
        "unit": "$134.00/IP",
        "soldOut": false
      },
      {
        "id": "mylive120",
        "label": "Malaysia-Live",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 134.0,
        "unit": "$134.00/IP",
        "soldOut": false
      },
      {
        "id": "sglive120",
        "label": "Singapore-Live",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 134.0,
        "unit": "$134.00/IP",
        "soldOut": false
      },
      {
        "id": "twlivechunghwa120",
        "label": "Tai Wan-ChungHwa Operator Live",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2880,
        "total": 134.0,
        "unit": "$134.00/IP",
        "soldOut": false
      },
      {
        "id": "uklive120",
        "label": "United Kingdom-Live",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2880,
        "total": 134.0,
        "unit": "$134.00/IP",
        "soldOut": false
      },
      {
        "id": "uslive120",
        "label": "United States-Live",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "120 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2880,
        "total": 134.0,
        "unit": "$134.00/IP",
        "soldOut": false
      },
      {
        "id": "jplive360",
        "label": "Japan-Live",
        "countryCode": "JP",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 389.0,
        "unit": "$389.00/IP",
        "soldOut": false
      },
      {
        "id": "mylive360",
        "label": "Malaysia-Live",
        "countryCode": "MY",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 389.0,
        "unit": "$389.00/IP",
        "soldOut": false
      },
      {
        "id": "sglive360",
        "label": "Singapore-Live",
        "countryCode": "SG",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 389.0,
        "unit": "$389.00/IP",
        "soldOut": false
      },
      {
        "id": "twlivechunghwa360",
        "label": "Tai Wan-ChungHwa Operator Live",
        "countryCode": "TW",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 8640,
        "total": 389.0,
        "unit": "$389.00/IP",
        "soldOut": false
      },
      {
        "id": "uklive360",
        "label": "United Kingdom-Live",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 8640,
        "total": 389.0,
        "unit": "$389.00/IP",
        "soldOut": false
      },
      {
        "id": "uslive360",
        "label": "United States-Live",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "360 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 8640,
        "total": 389.0,
        "unit": "$389.00/IP",
        "soldOut": false
      }
    ]
  },
  {
    "id": "datacenter",
    "name": "Proxys de datacenter",
    "eyebrow": "DATACENTER PROXIES",
    "description": "Utilisez un datacenter pour vos automatisations autorisées et vos accès courants aux données.",
    "plans": [
      {
        "id": "br1",
        "label": "Brésil",
        "countryCode": "BR",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Amérique du Sud",
        "area": "Amérique du Sud",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "ca1",
        "label": "Canada",
        "countryCode": "CA",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Amérique du Nord",
        "area": "Amérique du Nord",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "fr1",
        "label": "France",
        "countryCode": "FR",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "ge1",
        "label": "Allemagne",
        "countryCode": "DE",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "it1",
        "label": "Italie",
        "countryCode": "IT",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "sp1",
        "label": "Espagne",
        "countryCode": "ES",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "th1",
        "label": "Thaïlande",
        "countryCode": "TH",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "uk1",
        "label": "Royaume-Uni",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "us1",
        "label": "US",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "30 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 720,
        "total": 0.55,
        "unit": "$0.55/IP",
        "soldOut": false
      },
      {
        "id": "br2",
        "label": "Brésil",
        "countryCode": "BR",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Amérique du Sud",
        "area": "Amérique du Sud",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "ca2",
        "label": "Canada",
        "countryCode": "CA",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Amérique du Nord",
        "area": "Amérique du Nord",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "fr2",
        "label": "France",
        "countryCode": "FR",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "ge2",
        "label": "Allemagne",
        "countryCode": "DE",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "it2",
        "label": "Italie",
        "countryCode": "IT",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "sp2",
        "label": "Espagne",
        "countryCode": "ES",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "th2",
        "label": "Thaïlande",
        "countryCode": "TH",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Asie",
        "area": "Asie",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "uk2",
        "label": "Royaume-Uni",
        "countryCode": "GB",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "Europe",
        "area": "Europe",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      },
      {
        "id": "us2",
        "label": "US",
        "countryCode": "US",
        "quantity": "1 IP",
        "duration": "90 jours",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 2160,
        "total": 1.5,
        "unit": "$1.50/IP",
        "soldOut": false
      }
    ]
  },
  {
    "id": "static-daily",
    "name": "IP résidentielles à la journée",
    "eyebrow": "DAILY RESIDENTIAL",
    "description": "Choisissez une IP résidentielle fixe par région et par jour, puis vérifiez sa connexion et sa date d’expiration.",
    "plans": [
      {
        "id": "usindianaoneday-10",
        "label": "United States-OneDay",
        "countryCode": "US",
        "quantity": "10 IP",
        "duration": "1 jour",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 24,
        "total": 5.0,
        "unit": "$0.50/IP",
        "soldOut": false
      },
      {
        "id": "usindianaoneday-25",
        "label": "United States-OneDay",
        "countryCode": "US",
        "quantity": "25 IP",
        "duration": "1 jour",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 24,
        "total": 11.0,
        "unit": "$0.44/IP",
        "soldOut": false
      },
      {
        "id": "usindianaoneday-65",
        "label": "United States-OneDay",
        "countryCode": "US",
        "quantity": "65 IP",
        "duration": "1 jour",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 24,
        "total": 24.7,
        "unit": "$0.38/IP",
        "soldOut": false
      },
      {
        "id": "usindianaoneday-180",
        "label": "United States-OneDay",
        "countryCode": "US",
        "quantity": "180 IP",
        "duration": "1 jour",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 24,
        "total": 57.6,
        "unit": "$0.32/IP",
        "soldOut": false
      },
      {
        "id": "usindianaoneday-450",
        "label": "United States-OneDay",
        "countryCode": "US",
        "quantity": "450 IP",
        "duration": "1 jour",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 24,
        "total": 121.5,
        "unit": "$0.27/IP",
        "soldOut": false
      },
      {
        "id": "usindianaoneday-1000",
        "label": "United States-OneDay",
        "countryCode": "US",
        "quantity": "1000 IP",
        "duration": "1 jour",
        "areaKey": "America",
        "area": "Amériques",
        "durationOrder": 24,
        "total": 180.0,
        "unit": "$0.18/IP",
        "soldOut": false
      }
    ]
  },
  {
    "id": "unlimited",
    "name": "Forfaits de bande passante",
    "eyebrow": "BANDWIDTH PLANS",
    "description": "Choisissez le débit et la durée, puis gérez les proxys avec votre Unlimited KEY.",
    "plans": [
      {
        "id": "unlimited-trial",
        "label": "",
        "quantity": "200 Mbps",
        "duration": "1 heure",
        "areaKey": "",
        "area": "",
        "durationOrder": 1,
        "total": 15.0,
        "unit": "$15.00/h",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-300",
        "label": "",
        "quantity": "300 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 288.0,
        "unit": "$288.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-400",
        "label": "",
        "quantity": "400 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 304.0,
        "unit": "$304.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-500",
        "label": "",
        "quantity": "500 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 322.0,
        "unit": "$322.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-600",
        "label": "",
        "quantity": "600 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 334.0,
        "unit": "$334.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-700",
        "label": "",
        "quantity": "700 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 347.0,
        "unit": "$347.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-800",
        "label": "",
        "quantity": "800 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 358.0,
        "unit": "$358.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-900",
        "label": "",
        "quantity": "900 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 362.0,
        "unit": "$362.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-200",
        "label": "",
        "quantity": "200 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 365.0,
        "unit": "$365.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-oneday-1000",
        "label": "",
        "quantity": "1000 Mbps",
        "duration": "1 jour",
        "areaKey": "",
        "area": "",
        "durationOrder": 24,
        "total": 368.0,
        "unit": "$368.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-200",
        "label": "",
        "quantity": "200 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 854.0,
        "unit": "$122.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-300",
        "label": "",
        "quantity": "300 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 910.0,
        "unit": "$130.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-400",
        "label": "",
        "quantity": "400 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1008.0,
        "unit": "$144.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-500",
        "label": "",
        "quantity": "500 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1120.0,
        "unit": "$160.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-600",
        "label": "",
        "quantity": "600 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1204.0,
        "unit": "$172.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-700",
        "label": "",
        "quantity": "700 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1260.0,
        "unit": "$180.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-800",
        "label": "",
        "quantity": "800 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1309.0,
        "unit": "$187.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-900",
        "label": "",
        "quantity": "900 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1372.0,
        "unit": "$196.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-week-1000",
        "label": "",
        "quantity": "1000 Mbps",
        "duration": "7 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 168,
        "total": 1414.0,
        "unit": "$202.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-200",
        "label": "",
        "quantity": "200 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 1470.0,
        "unit": "$98.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-300",
        "label": "",
        "quantity": "300 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 1740.0,
        "unit": "$116.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-400",
        "label": "",
        "quantity": "400 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2010.0,
        "unit": "$134.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-500",
        "label": "",
        "quantity": "500 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2190.0,
        "unit": "$146.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-200",
        "label": "",
        "quantity": "200 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 2190.0,
        "unit": "$73.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-600",
        "label": "",
        "quantity": "600 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2370.0,
        "unit": "$158.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-700",
        "label": "",
        "quantity": "700 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2505.0,
        "unit": "$167.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-300",
        "label": "",
        "quantity": "300 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 2580.0,
        "unit": "$86.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-800",
        "label": "",
        "quantity": "800 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2595.0,
        "unit": "$173.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-900",
        "label": "",
        "quantity": "900 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2700.0,
        "unit": "$180.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-15-1000",
        "label": "",
        "quantity": "1000 Mbps",
        "duration": "15 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 360,
        "total": 2805.0,
        "unit": "$187.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-400",
        "label": "",
        "quantity": "400 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 3180.0,
        "unit": "$106.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-500",
        "label": "",
        "quantity": "500 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 3600.0,
        "unit": "$120.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-600",
        "label": "",
        "quantity": "600 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 3960.0,
        "unit": "$132.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-700",
        "label": "",
        "quantity": "700 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 4260.0,
        "unit": "$142.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-800",
        "label": "",
        "quantity": "800 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 4470.0,
        "unit": "$149.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-900",
        "label": "",
        "quantity": "900 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 4740.0,
        "unit": "$158.00/jour",
        "soldOut": false
      },
      {
        "id": "unlimited-30-1000",
        "label": "",
        "quantity": "1000 Mbps",
        "duration": "30 jours",
        "areaKey": "",
        "area": "",
        "durationOrder": 720,
        "total": 4920.0,
        "unit": "$164.00/jour",
        "soldOut": false
      }
    ]
  },
  {
    "id": "short",
    "name": "Proxys résidentiels de courte durée",
    "eyebrow": "SHORT-TERM RESIDENTIAL",
    "description": "Achetez un quota d’IP, créez des proxys résidentiels temporaires et consultez leur historique et leur expiration.",
    "plans": [
      {
        "id": "short1",
        "label": "",
        "quantity": "60 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 6.0,
        "unit": "$0.10/IP",
        "soldOut": false
      },
      {
        "id": "short2",
        "label": "",
        "quantity": "300 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 24.0,
        "unit": "$0.08/IP",
        "soldOut": false
      },
      {
        "id": "short3",
        "label": "",
        "quantity": "800 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 48.0,
        "unit": "$0.06/IP",
        "soldOut": false
      },
      {
        "id": "short4",
        "label": "",
        "quantity": "2000 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 100.0,
        "unit": "$0.05/IP",
        "soldOut": false
      },
      {
        "id": "short5",
        "label": "",
        "quantity": "8000 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 320.0,
        "unit": "$0.04/IP",
        "soldOut": false
      },
      {
        "id": "short6",
        "label": "",
        "quantity": "40000 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 1200.0,
        "unit": "$0.03/IP",
        "soldOut": false
      },
      {
        "id": "short7",
        "label": "",
        "quantity": "200000 IP",
        "duration": "Se reporter à la validité réelle du plan",
        "areaKey": "",
        "area": "",
        "durationOrder": 0,
        "total": 4000.0,
        "unit": "$0.02/IP",
        "soldOut": false
      }
    ]
  }
];
 const originalTabs = { 'static-daily': 'staticDaily', mobile: 'mobileDynamic', unlimited: 'dynamicUnlimited' };
 const aliases = { 'ai-dedicated-line': 'ai', staticDaily: 'static-daily', mobileDynamic: 'mobile', dynamicUnlimited: 'unlimited' };
 const perIP = new Set(['static', 'ai', 'datacenter', 'live']);
 const quantityLimit = (product,plan) => perIP.has(product.id) ||
  (product.id === 'unlimited' && isTrial(plan)) ? 100 : 1;
 const clampQuantity = (quantity, product, plan) => Math.max(1,Math.min(quantityLimit(product,plan),Math.trunc(Number(quantity)) || 1));
 function readSelection(search) {
  const params = new URLSearchParams(search);
  const requested = aliases[params.get('tab')] || params.get('tab');
  const planId = params.get('plan');
  const ai = products.find(item => item.id === 'ai');
  const product = requested === 'static' && ai?.plans.some(item => item.id === planId)
   ? ai : products.find(item => item.id === requested) || products[0];
  const plan = product.plans.find(item => !item.soldOut && item.id === planId) || product.plans.find(item => !item.soldOut);
  return { product, plan, quantity:plan ? clampQuantity(params.get('quantity'),product,plan) : 1 };
 }
 const money = value => '$' + Number(value).toFixed(2);
 function bandwidthMbps(plan) {
  const rate = String(plan?.quantity ?? '').match(/^\s*(\d+(?:[,.]\d+)*)\s*(Mbps|Gbps|M)(?=\s|$|[\u3400-\u9fff])/i);
  if (!rate) return null;
  const value = Number(rate[1].replaceAll(',', ''));
  return Number.isFinite(value) ? value * (rate[2].toLowerCase() === 'gbps' ? 1000 : 1) : null;
 }
 function plansByBandwidth(plans) {
  return [...plans].sort((a, b) =>
   (bandwidthMbps(a) ?? Number.MAX_VALUE) - (bandwidthMbps(b) ?? Number.MAX_VALUE));
 }
 function isTrial(plan) {
  return plan.durationOrder > 0 && plan.durationOrder < 24;
 }
 if (typeof module === 'object' && module.exports) module.exports = { products, readSelection, money, originalTabs };
 if (typeof document === 'undefined') return;
 const main = document.querySelector('main[data-workspace-page="purchase"]');
 if (!main) return;
 // Separate the region before substituting the local country name. A country
 // name can contain its own hyphen, e.g. États-Unis or Royaume-Uni.
 const locale = document.documentElement.lang || 'en';
 const countryNames = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames([locale], {type:'region'}) : null;
 if (countryNames && !locale.startsWith('zh')) {
  for (const product of products) for (const plan of product.plans) {
   if (!plan.countryCode) continue;
   const country = countryNames.of(plan.countryCode);
   const split = plan.label === country ? -1 : plan.label.startsWith(country + '-') ? country.length : plan.label.indexOf('-');
   plan.label = country + (split >= 0 ? plan.label.slice(split) : '');
  }
 }
 const $ = selector => main.querySelector(selector);
 const tabs = [...main.querySelectorAll('[data-purchase-tab]')];
 const options = $('#purchase-plan-options');
 const layout = $('.ws-purchase-layout');
 const areaField = $('#purchase-area');
 const durationField = $('#purchase-duration');
 const quantityField = $('#purchase-quantity');
 const dialog = $('#purchase-order-dialog');
 const preview = $('#purchase-preview');
 const status = $('#purchase-status');
 const promoForm = $('#purchase-promo');
 const promoInput = $('#purchase-promo-code');
 const promoStatus = $('#purchase-promo-status');
 let selected = readSelection(window.location.search), backdrop = false;
 let animation = null, pending = null;
 function updateUrl(push) {
  const url = new URL(window.location.href);
  url.searchParams.set('tab', selected.product.id);
  if (selected.plan) url.searchParams.set('plan', selected.plan.id);
  else url.searchParams.delete('plan');
  if (selected.quantity > 1) url.searchParams.set('quantity', selected.quantity);
  else url.searchParams.delete('quantity');
  url.searchParams.delete('promo');
  if (url.href !== window.location.href) window.history[push ? 'pushState' : 'replaceState'](null, '', url.pathname + url.search + url.hash);
 }
 function chosenQuantity() {
  if (!selected.plan) return '—';
  const {product, plan, quantity} = selected;
  return perIP.has(product.id) ? quantity + ' IP' : displayQuantity(product, plan);
 }
 function displayQuantity(product, plan) {
  const rate = product.id === 'unlimited' ? bandwidthMbps(plan) : null;
  return rate === null ? plan.quantity : rate + ' Mbps';
 }
 function quantityLabel(product) {
  if (product.id === 'unlimited') return "Débit";
  if (['dynamic', 'mobile'].includes(product.id)) return "Trafic inclus";
  return "Quantité de colis";
 }
 function chosenDuration() {
  if (!selected.plan) return '—';
  return selected.product.id === 'unlimited' && isTrial(selected.plan) && selected.quantity > 1
   ? selected.plan.durationOrder * selected.quantity + " heures" : selected.plan.duration;
 }
 const release = window.RedRockRelease;
 const confirm = $('#purchase-live-confirm');
 const confirmStatus = $('#purchase-live-status');
 const applyPromo = promoForm.querySelector('button');
 const notice = $('#release-status');
 let catalogLoaded = false;
 let appliedQuote = null;
 let reviewedQuote = null;

 function quoteInput() {
  return {productId:selected.product.id,planId:selected.plan?.id,quantity:selected.quantity,promoCode:promoInput.value.trim()};
 }
 function signature(input) { return JSON.stringify(input); }
 function validAppliedQuote() {
  return appliedQuote && appliedQuote.key === signature(quoteInput()) ? appliedQuote.value : null;
 }
 async function getQuote() {
  if (!catalogLoaded || !selected.plan) throw new Error('Catalog not loaded');
  const request = quoteInput();
  const key = signature(request);
  const result = await release.call('quotePurchase',request);
  if (key !== signature(quoteInput()) || pending) return null;
  if (typeof result?.quoteId !== 'string' || !result.quoteId ||
      ![result.totalCents,result.discountCents].every(value => Number.isSafeInteger(value) && value >= 0) ||
      !Number.isSafeInteger(result.totalCents + result.discountCents)) throw new Error('Invalid quote');
  appliedQuote = {key,value:result};
  renderTotals();
  return result;
 }
 function renderTotals() {
  const reference = selected.plan ? Math.round(selected.plan.total * 100) * selected.quantity : null;
  const current = validAppliedQuote();
  const total = current?.totalCents ?? reference;
  $('#purchase-summary-total').textContent = total === null ? '—' : money(total/100);
  $('#purchase-promo-breakdown').hidden = !current?.discountCents;
  if (current) {
   $('#purchase-promo-subtotal').textContent = money((current.totalCents + current.discountCents)/100);
   $('#purchase-promo-discount').textContent = '−' + money(current.discountCents/100);
  }
 }
 function restorePromo() {
  appliedQuote = null;
  promoInput.value = '';
  release.status(promoStatus,'');
 }
 promoForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!promoInput.value.trim()) { promoInput.focus(); return; }
  if (applying || applyPromo.disabled) return;
  applying = true;
  await release.action(applyPromo,promoStatus,async () => {
   const result = await getQuote();
   if (result) release.status(promoStatus,result.discountCents
    ? release.t('优惠已计入报价。','Discount included in the quote.')
    : release.t('已更新报价。','Quote updated.'));
  });
  applying = false;
  refreshActions();
 });
 promoInput.addEventListener('input', () => {
  appliedQuote = null;
  release.status(promoStatus,'');
  renderTotals();
 });
 function refreshActions() {
  const quoting = catalogLoaded && !layout.inert && Boolean(selected.plan) && release.has('quotePurchase');
  preview.disabled = !quoting || !release.has('createOrder') || reviewing;
  applyPromo.disabled = !quoting || applying;
  promoInput.disabled = !quoting;
 }
 let reviewing = false;
 let applying = false;

 async function loadCurrentCatalog() {
  if (!release.has('loadPurchaseCatalog')) return;
  try {
   const result = await release.call('loadPurchaseCatalog',{});
   if (!Array.isArray(result?.products)) throw new Error('Invalid catalog');
   const byId = new Map(result.products.map(product => [product.id,product]));
   const updated = products.map(product => {
    const current = byId.get(product.id);
    // Older catalogs contain eight products. Never quote a reference AI plan.
    if (product.id === 'ai' && !current) return {...product,plans:[],starting:''};
    if (!Array.isArray(current?.plans)) throw new Error('Missing product');
    const ids = new Set();
    for (const plan of current.plans) {
     if (!/^[a-z0-9_-]+$/i.test(plan.id) || typeof plan.id !== 'string' || ids.has(plan.id) ||
         !['label','quantity','duration','areaKey','area','unit'].every(key => typeof plan[key] === 'string') ||
         (plan.countryCode != null && !/^[A-Z]{2}$/.test(plan.countryCode)) ||
         !Number.isSafeInteger(plan.durationOrder) || plan.durationOrder < 0 ||
         !Number.isFinite(plan.total) || plan.total < 0 || typeof plan.soldOut !== 'boolean') throw new Error('Invalid plan');
     ids.add(plan.id);
    }
    return {...product,plans:current.plans,starting:current.starting};
   });
   animation?.cancel(); animation = null; pending = null; setSwitching(false);
   products = updated;
   catalogLoaded = true;
   selected = readSelection(window.location.search);
   const about = $('#purchase-availability');
   about.textContent = release.t('以确认订单时的报价与库存为准。','Price and availability are confirmed when you review your order.');
   $('#purchase-catalog-title').textContent = release.t('可选套餐','Available plans');
   render();
   release.status(notice, release.has('quotePurchase') && release.has('createOrder') ? '' : release.pending);
  } catch {
   release.status(notice,release.pending);
  }
 }
 function row(parent, label, value) {
  const wrapper = document.createElement('div'), term = document.createElement('dt'), definition = document.createElement('dd');
  term.textContent = label; definition.textContent = value; wrapper.append(term, definition); parent.append(wrapper);
 }
 function setOptions(field, entries, value) {
  field.replaceChildren(...[...entries].map(([id, label]) => {
   const option = document.createElement('option');
   option.value = id; option.textContent = label;
   return option;
  }));
  field.value = String(value);
 }
 function renderSelectionDetails() {
  for (const id of ['purchase-config-quantity','purchase-summary-package']) $('#'+id).textContent = chosenQuantity();
  for (const id of ['purchase-config-duration','purchase-summary-duration']) $('#'+id).textContent = chosenDuration();
  $('#purchase-summary-unit').textContent = selected.plan?.unit ?? '—';
  renderTotals();
 }
 function planFlag(code) {
  const ns = 'http://www.w3.org/2000/svg';
  const flag = document.createElementNS(ns, 'svg');
  flag.setAttribute('class', 'ws-plan-flag');
  flag.setAttribute('viewBox', '0 0 30 20');
  flag.setAttribute('aria-hidden', 'true');
  flag.setAttribute('focusable', 'false');
  const icon = document.createElementNS(ns, 'use');
  icon.setAttribute('href', '/assets/plan-flags.svg#' + (code || 'global'));
  flag.append(icon);
  return flag;
 }
 function renderPlanTitle(title, item, fallback) {
  const name = document.createElement('span');
  const text = item.label || fallback;
  const country = item.countryCode && countryNames?.of(item.countryCode);
  const split = !item.countryCode ? -1 : country && text.startsWith(country)
   ? (text[country.length] === '-' ? country.length : -1) : text.indexOf('-');
  name.textContent = split > 0 ? text.slice(0, split) : text;
  if (split > 0) {
   const detail = document.createElement('span');
   detail.className = 'ws-plan-region';
   detail.textContent = text.slice(split + 1);
   name.append(' – ', detail);
  }
  title.className = 'ws-plan-place';
  title.append(planFlag(item.countryCode), name);
 }
 function renderBandwidthPlans(plans) {
  const groups = new Map();
  const cards = [];
  let expanded = true;
  for (const plan of [...plans].sort((a, b) => a.durationOrder - b.durationOrder)) {
   if (!groups.has(plan.durationOrder)) groups.set(plan.durationOrder, []);
   groups.get(plan.durationOrder).push(plan);
  }

  function part(parent, tag, className, content = '') {
   const element = document.createElement(tag);
   element.className = className;
   element.textContent = content;
   parent.append(element);
   return element;
  }

  function select(card, plan) {
   card.plan = plan;
   selected = { product:selected.product, plan, quantity:card.quantity };
   expanded = true;
   cards.forEach(item => item.refresh());
   renderSelectionDetails();
   updateUrl(false);
   status.textContent = "Package sélectionné mis à jour.";
  }

  for (const tiers of groups.values()) {
   const sorted = plansByBandwidth(tiers);
   const available = sorted.filter(plan => !plan.soldOut);
   const initial = available.find(plan => plan.id === selected.plan.id) || available[0] || sorted[0];
   const card = { plan:initial, quantity:initial.id === selected.plan.id ? selected.quantity : 1 };
   const trial = isTrial(initial);
   const title = trial ? "Essai" : initial.duration;
   const units = trial ? ["heure", "heures"] : ["jour", "jours"];
   const article = part(options, 'div', 'ws-bandwidth-plan');
   const term = part(article, 'button', 'ws-bandwidth-heading');
   term.type = 'button';
   term.disabled = !available.length;
   const termCopy = part(term, 'span', 'ws-bandwidth-term-copy');
   const termLabel = part(termCopy, 'span', 'ws-bandwidth-term', title);
   termLabel.prepend(planFlag(initial.countryCode));
   const overview = part(termCopy, 'span', 'ws-bandwidth-overview');
   const amount = part(term, 'strong', 'ws-bandwidth-amount');
   const chevron = part(term, 'span', 'ws-bandwidth-chevron');
   chevron.setAttribute('aria-hidden', 'true');
   const disclosure = part(article, 'div', 'ws-bandwidth-disclosure');
   disclosure.id = 'purchase-bandwidth-' + initial.durationOrder;
   term.setAttribute('aria-controls', disclosure.id);
   const clip = part(disclosure, 'div', 'ws-bandwidth-disclosure-clip');
   const controls = part(clip, 'div', 'ws-bandwidth-controls');
   controls.dataset.trial = String(trial);
   const fixedTrial = trial && sorted.length === 1;
   controls.dataset.fixed = String(fixedTrial);
   const tierHeader = part(controls, 'div', 'ws-bandwidth-tier-header');
   part(tierHeader, 'span', '', "Bande passante");
   const rate = part(tierHeader, 'strong', 'ws-bandwidth-rate');
   const chips = [];
   let hours, hoursUnit, decrease, increase, slider, sliderTrack;

   if (!fixedTrial) {
    const group = part(controls, 'div', 'ws-bandwidth-chips');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title + ' · ' + "Bande passante");
    for (const plan of sorted) {
     const mbps = bandwidthMbps(plan);
     const chip = part(group, 'button', 'ws-bandwidth-chip', mbps === null ? plan.quantity : mbps + 'M');
     chip.type = 'button';
     chip.disabled = plan.soldOut;
     chip.setAttribute('aria-label', displayQuantity(selected.product, plan) + (plan.soldOut ? ' · ' + "Épuisé" : ''));
     chip.addEventListener('click', () => select(card, plan));
     chips.push({chip, plan});
    }
    if (available.length > 1) {
     const rail = part(controls, 'div', 'ws-bandwidth-rail');
     sliderTrack = part(rail, 'span', 'ws-bandwidth-track');
     sliderTrack.setAttribute('aria-hidden', 'true');
     slider = part(rail, 'input', 'ws-bandwidth-slider');
     slider.type = 'range';
     slider.min = '0';
     slider.max = String(available.length - 1);
     slider.step = '1';
     slider.setAttribute('aria-label', title + ' · ' + "Régler la bande passante");
     slider.addEventListener('input', () => select(card, available[Number(slider.value)]));
    }
   }
   if (trial && available.length) {
    const stepper = part(controls, 'div', 'ws-bandwidth-stepper');
    decrease = part(stepper, 'button', 'ws-bandwidth-stepper-button', '−');
    const duration = part(stepper, 'output', 'ws-bandwidth-stepper-duration');
    hours = part(duration, 'span', 'ws-bandwidth-hours');
    hoursUnit = part(duration, 'span', 'ws-bandwidth-hours-unit');
    increase = part(stepper, 'button', 'ws-bandwidth-stepper-button', '+');
    decrease.type = increase.type = 'button';
    decrease.setAttribute('aria-label', "Diminution de la durée de l'essai");
    increase.setAttribute('aria-label', "Augmenter la durée de l'essai");
    const adjust = step => {
     card.quantity = clampQuantity(card.quantity + step, selected.product, card.plan);
     if (selected.plan === card.plan) select(card, card.plan);
     else card.refresh();
    };
    decrease.addEventListener('click', () => adjust(-1));
    increase.addEventListener('click', () => adjust(1));
   }

   const formula = part(controls, 'span', 'ws-bandwidth-formula');
   term.addEventListener('click', () => {
    if (selected.plan !== card.plan || !expanded) select(card, card.plan);
    else {
     expanded = false;
     card.refresh();
    }
   });
   card.refresh = () => {
    const {plan, quantity} = card;
    const active = plan.id === selected.plan.id;
    const bandwidth = displayQuantity(selected.product, plan);
    const termUnits = trial ? plan.durationOrder : plan.durationOrder / 24;
    const count = termUnits * quantity;
    const unitAmount = money(termUnits > 0 ? plan.total / termUnits : plan.total);
    article.dataset.selected = String(active);
    const open = active && expanded;
    disclosure.inert = !open;
    term.setAttribute('aria-expanded', String(open));
    overview.textContent = plan.soldOut ? "Épuisé" : bandwidth + ' · ' + plan.unit;
    rate.textContent = bandwidth;
    amount.textContent = plan.soldOut ? '—' : money(Math.round(plan.total * 100) * quantity / 100);
    formula.textContent = !plan.soldOut && count > 0 ? count + ' ' + units[count === 1 ? 0 : 1] + ' × ' + unitAmount : '';
    chips.forEach(({chip, plan: tier}) => chip.setAttribute('aria-pressed', String(tier === plan)));
    if (slider) {
     const index = available.indexOf(plan);
     sliderTrack.style.setProperty('--bandwidth-position', index / (available.length - 1) * 100 + '%');
     slider.value = String(index);
     slider.setAttribute('aria-valuetext', bandwidth);
    }
    if (hours) {
     hours.textContent = String(count);
     hoursUnit.textContent = units[count === 1 ? 0 : 1];
     decrease.disabled = quantity <= 1;
     increase.disabled = quantity >= quantityLimit(selected.product,plan);
    }
   };
   cards.push(card);
   card.refresh();
  }
 }
 function render() {
  const { product, plan } = selected;
  const bandwidth = product.id === 'unlimited';
  const traffic = ['dynamic', 'mobile'].includes(product.id);
  const label = quantityLabel(product);
  layout.dataset.planMetric = bandwidth ? 'bandwidth' : traffic ? 'traffic' : 'quantity';
  $('#purchase-plan-legend').textContent = traffic ? "Choisissez un paquet de données" : "Choisir un paquet";
  const planNote = $('#purchase-plan-note');
  if (!planNote.dataset.defaultText) planNote.dataset.defaultText = planNote.textContent;
  planNote.textContent = bandwidth ? "Le trafic est illimité. Sélectionnez un plan pour ajuster sa bande passante ou ses heures d'essai."
   : traffic ? "Le trafic inclus est affiché en GB."
   : planNote.dataset.defaultText;
  $('#purchase-config-quantity-label').textContent = label;
  $('#purchase-summary-package-label').textContent = bandwidth ? "Bande passante sélectionnée" : traffic ? label : "Paquet sélectionné";
  $('#purchase-summary-unlimited-traffic').hidden = !bandwidth;
  tabs.forEach(tab => {
   const active = tab.dataset.purchaseTab === product.id;
   tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1;
  });
  $('#purchase-product-panel').setAttribute('aria-labelledby', 'purchase-tab-' + product.id);
  $('#purchase-product-eyebrow').textContent = product.eyebrow;
  $('#purchase-product-name').textContent = product.name;
  $('#purchase-product-description').textContent = product.description;
  $('#purchase-starting-price').textContent = catalogLoaded ? product.starting || '' : productPrices[product.id].starting;
  if (!plan) {
   for (const id of ['purchase-area-field','purchase-duration-field','purchase-quantity-field']) $('#'+id).hidden = true;
   options.replaceChildren();
   $('#purchase-plan-count').textContent = release.t('当前暂无可购买套餐。','No plans are currently available.');
   for (const id of ['purchase-config-network','purchase-summary-product']) $('#'+id).textContent = product.name;
   for (const id of ['purchase-config-region','purchase-summary-unit','purchase-summary-region']) $('#'+id).textContent = '—';
   release.status(promoStatus,'');
   renderSelectionDetails();
   refreshActions();
   return;
  }
  const areas = new Map(product.plans.filter(item => !item.soldOut && item.areaKey).map(item => [item.areaKey,item.area]));
  const areaPlans = product.plans.filter(item => item.areaKey === plan.areaKey);
  const durations = new Map(areaPlans.filter(item => !item.soldOut && item.durationOrder).sort((a,b) => a.durationOrder-b.durationOrder).map(item => [item.durationOrder,item.duration]));
  $('#purchase-area-field').hidden = !areas.size;
  $('#purchase-duration-field').hidden = bandwidth || (durations.size < 2 && product.id !== 'ai');
  setOptions(areaField,areas,plan.areaKey);
  setOptions(durationField,durations,plan.durationOrder);
  const visiblePlans = areaPlans.filter(item => item.durationOrder === plan.durationOrder);
  $('#purchase-plan-count').textContent = bandwidth ? '' : "Affichage " + visiblePlans.length + " des " + product.plans.length + ' plans';
  quantityField.value = String(selected.quantity);
  $('#purchase-quantity-field').hidden = bandwidth || quantityLimit(product,plan) === 1;
  $('#purchase-quantity-label').textContent = "Quantité";
  options.replaceChildren();
  if (bandwidth) renderBandwidthPlans(areaPlans);
  else visiblePlans.forEach(item => {
   const label = document.createElement('label'), input = document.createElement('input'), body = document.createElement('span'), title = document.createElement('strong'), quantity = document.createElement('span'), price = document.createElement('b'), condition = document.createElement('small');
   label.className = 'ws-purchase-plan-option'; label.dataset.selected = String(item.id === plan.id);
   input.type = 'radio'; input.name = 'purchase-plan'; input.id = 'purchase-plan-' + item.id; input.value = item.id; input.checked = item.id === plan.id;
   input.disabled = item.soldOut;
   renderPlanTitle(title, item, traffic ? quantityLabel(product) : "Forfait");
   quantity.textContent = displayQuantity(product, item);
   price.textContent = item.soldOut ? "Épuisé" : money(item.total); condition.textContent = item.unit + ' · ' + item.duration;
   body.className = 'ws-purchase-plan-option-body'; body.append(title, quantity, condition); label.append(input, body, price); options.append(label);
   input.addEventListener('change', () => { if (input.checked && !item.soldOut) { selected = { product, plan: item, quantity:perIP.has(product.id) ? selected.quantity : 1 }; render(); $('#purchase-plan-' + item.id)?.focus(); updateUrl(false); status.textContent = "Package sélectionné mis à jour."; } });
  });
  const values = {
   'purchase-config-network': product.name, 'purchase-config-region': plan.label || plan.area || (catalogLoaded ? '—' : productPrices[product.id].region),
   'purchase-summary-product': product.name, 'purchase-summary-region': plan.label || plan.area || (catalogLoaded ? '—' : productPrices[product.id].region),
  };
  Object.entries(values).forEach(([id,value]) => $('#'+id).textContent = value);
  release.status(promoStatus,'');
  renderSelectionDetails();
  refreshActions();
 }
 function chooseGroup(area,duration) {
  const { product } = selected;
  const available = product.plans.filter(item => item.areaKey === area && !item.soldOut);
  const matching = available.filter(item => item.durationOrder === duration);
  let plan = matching[0] || available[0];
  if (product.id === 'unlimited' && matching.length) {
   const bandwidth = bandwidthMbps(selected.plan);
   plan = (bandwidth !== null && matching.find(item => bandwidthMbps(item) === bandwidth)) ||
    plansByBandwidth(matching)[0];
  }
  if (!plan) return;
  selected = { product, plan, quantity:perIP.has(product.id) ? selected.quantity : 1 }; render(); updateUrl(false);
 }
 areaField.addEventListener('change', () => chooseGroup(areaField.value,selected.plan.durationOrder));
 durationField.addEventListener('change', () => chooseGroup(selected.plan.areaKey,Number(durationField.value)));
 quantityField.addEventListener('input', () => {
  selected.quantity = clampQuantity(quantityField.value,selected.product,selected.plan);
  renderSelectionDetails(); updateUrl(false);
 });
 quantityField.addEventListener('blur', () => { quantityField.value = String(selected.quantity); });

 const motionAllowed = () => typeof layout?.animate === 'function' && document.documentElement?.dataset.motion !== 'off' &&
  (document.documentElement?.dataset.motion === 'on' || !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
 function commitSelection(change) {
  selected = change.selection;
  if (change.restore) restorePromo();
  render();
  if (change.push) updateUrl(true);
  status.textContent = change.push ? "Mise à jour de la référence du produit et du paquet." : '';
 }
 function setSwitching(active) {
  if (!layout) return;
  layout.inert = active;
  layout.setAttribute('aria-busy',String(active));
  refreshActions();
 }
 function switchSelection(selection,{push=false,restore=false}={}) {
  const change = {selection,push,restore};
  if (!motionAllowed() || (selection.product === selected.product && !pending)) {
   animation?.cancel(); animation = null; pending = null;
   setSwitching(false); commitSelection(change);
   return;
  }
  // Keep one fade-out running. The latest selected tab supplies the next panel.
  if (pending) { pending = change; return; }
  pending = change;
  const opacity = animation ? Number(window.getComputedStyle(layout).opacity) : 1;
  animation?.cancel();
  setSwitching(true);
  const fadeOut = layout.animate([{opacity},{opacity:0}],{duration:125,easing:'ease-in',fill:'forwards'});
  animation = fadeOut;
  fadeOut.finished.then(() => {
   if (animation !== fadeOut) return;
   const latest = pending;
   pending = null;
   commitSelection(latest);
   if (motionAllowed()) {
    const fadeIn = layout.animate([{opacity:0},{opacity:1}],{duration:195,easing:'ease-out'});
    animation = fadeIn;
    fadeOut.cancel();
    fadeIn.finished.then(() => {
     if (animation !== fadeIn) return;
     animation = null;
     setSwitching(false);
    },() => {});
   } else {
    fadeOut.cancel(); animation = null; setSwitching(false);
   }
  },() => {});
 }
 function chooseTab(id) {
  const product = products.find(item => item.id === id) || products[0];
  if (product === selected.product && !pending) return;
  switchSelection({ product, plan:product.plans.find(plan => !plan.soldOut), quantity:1 },{push:true});
 }
 tabs.forEach((tab,index) => {
  tab.addEventListener('click', () => chooseTab(tab.dataset.purchaseTab));
  tab.addEventListener('keydown', event => {
   const vertical = event.key === 'ArrowUp' || event.key === 'ArrowDown';
   const columns = vertical ? tabs.findIndex(item => item.offsetTop > tabs[0].offsetTop) : 0;
   if (vertical && columns < 1) return;
   const targets = {
    ArrowRight:index + 1, ArrowLeft:index - 1, ArrowUp:index - columns,
    ArrowDown:index + columns, Home:0, End:tabs.length - 1,
   };
   if (!Object.hasOwn(targets, event.key)) return;
   const next = (targets[event.key] + tabs.length) % tabs.length;
   event.preventDefault(); tabs[next].focus(); chooseTab(tabs[next].dataset.purchaseTab);
  });
 });
 window.addEventListener('popstate', () => { closeDialog(); switchSelection(readSelection(window.location.search),{restore:true}); });

 preview.addEventListener('click', async () => {
  if (reviewing || preview.disabled) return;
  reviewing = true;
  preview.disabled = true;
  release.status(status,'');
  try {
   const current = await getQuote();
   if (!current) return;
   const { product, plan } = selected;
   const details = $('#purchase-order-details');
   details.replaceChildren();
   row(details,release.t('产品','Product'),product.name);
   row(details,release.t('套餐数量','Package quantity'),chosenQuantity());
   row(details,release.t('地区','Regions'),plan.label || plan.area || '—');
   row(details,release.t('使用期限','Term'),chosenDuration());
   if (current.discountCents) row(details,release.t('优惠金额','Discount'),'−' + money(current.discountCents/100));
   $('#purchase-order-total').textContent = money(current.totalCents/100);
   release.status(confirmStatus,'');
   reviewedQuote = current;
   confirm.disabled = false;
   dialog.showModal();
   $('#purchase-order-title').focus();
  } catch {
   release.status(status,release.failed);
  } finally {
   reviewing = false;
   refreshActions();
  }
 });
 confirm.addEventListener('click', () => release.action(confirm,confirmStatus,async () => {
  if (!reviewedQuote) return;
  const result = await release.call('createOrder',{quoteId:reviewedQuote.quoteId});
  if (typeof result?.orderId !== 'string' || !result.orderId) throw new Error('Order not created');
  reviewedQuote = null;
  release.redirect(result.redirect,release.local('/dashboard/orders'));
 }));
 dialog.addEventListener('close', () => { reviewedQuote = null; });
 function closeDialog() { if (dialog.open) dialog.close(); }
 $('#purchase-order-close').addEventListener('click', closeDialog);
 $('#purchase-order-edit').addEventListener('click', closeDialog);
 dialog.addEventListener('close', () => {
  preview.focus();
 });
 const outside = event => { const rect = dialog.getBoundingClientRect(); return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom; };
 dialog.addEventListener('pointerdown', event => { backdrop = event.target === dialog && outside(event); });
 dialog.addEventListener('pointercancel', () => { backdrop = false; });
 dialog.addEventListener('click', event => { const close = backdrop && event.target === dialog && outside(event); backdrop = false; if (close) closeDialog(); });
 restorePromo();
 render();
 loadCurrentCatalog();
})();
