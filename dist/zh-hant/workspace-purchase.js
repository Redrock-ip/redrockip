(() => {
 'use strict';
 // Generated from the same pricing reference as the public product menu.
 const productPrices = {"dynamic": {"starting": "$0.50/GB 起", "region": "可用地區以套餐為準"}, "static": {"starting": "$6.00/IP 起", "region": "多個國家和地區"}, "mobile": {"starting": "$1.00/GB 起", "region": "可用地區以套餐為準"}, "datacenter": {"starting": "$0.55/IP 起", "region": "多個國家和地區"}, "static-daily": {"starting": "$0.18/IP 起", "region": "可用地區以套餐為準"}, "live": {"starting": "$36.00/IP 起", "region": "多個國家和地區"}, "unlimited": {"starting": "$15.00/小時 起", "region": "可用地區以套餐為準"}, "short": {"starting": "$0.02/IP 起", "region": "可用地區以套餐為準"}, "ai": {"starting": "$9.00/IP 起", "region": "美國-AI最佳化線路"}};
 let products = [
  {"id":"dynamic","name":"動態住宅代理","eyebrow":"ROTATING RESIDENTIAL","description":"按配置輪換住宅網路出口，適用於需要切換連線出口的資料訪問任務。","plans":{"id":["5g-resi","20g-resi","80g-resi","300g-resi","1000g-resi","3000g-resi","10000g-resi"],"label":"","quantity":["5 GB","20 GB","80 GB","300 GB","1000 GB","3000 GB","10000 GB"],"duration":"以實際套餐有效期為準","areaKey":"","area":"","durationOrder":0,"total":[8.0,26.0,80.0,240.0,650.0,1650.0,5000.0],"unit":["$1.60/GB","$1.30/GB","$1.00/GB","$0.80/GB","$0.65/GB","$0.55/GB","$0.50/GB"],"soldOut":false}},
  {"id":"mobile","name":"動態行動住宅","eyebrow":"ROTATING MOBILE RESIDENTIAL","description":"透過行動網路建立連線，用於移動端體驗檢查與應用測試。","plans":{"id":["3g-mobile","10g-mobile","30g-mobile","100g-mobile","300g-mobile","1000g-mobile","3000g-mobile"],"label":"","quantity":["3 GB","10 GB","30 GB","100 GB","300 GB","1000 GB","3000 GB"],"duration":"以實際套餐有效期為準","areaKey":"","area":"","durationOrder":0,"total":[9.6,26.0,60.0,160.0,390.0,1100.0,3000.0],"unit":["$3.20/GB","$2.60/GB","$2.00/GB","$1.60/GB","$1.30/GB","$1.10/GB","$1.00/GB"],"soldOut":false}},
  {"id":"static","name":"靜態住宅代理","eyebrow":"STATIC RESIDENTIAL","description":"採用相對固定的住宅網路出口，適用於需要保持會話連續性的業務。","plans":{"id":["auqu3060","usml3070","usva3060","ashanoi3060","ashk3060","cano3070","euhesse3060","eulodon3060","eumadrid3060","eupr3060","itlom3060","jpnew3070","usca3060","usin3060","usnew3070","usnewny3070","uste3060","asidja3070","asph30800","ruspb30800","assg3060","astw3060","krsejong3070","krsl3070","mx3090","ngab30","sari3070","asmykl30110","asthmg30110","auqu601140","usml601330","usva601140","ashanoi601140","ashk601140","cano601330","euhesse601140","eulodon601140","eumadrid601140","eupr601140","itlom601140","jpnew601330","usca601140","usin601140","usnew601330","usnewny601330","uste601140","asidja601330","asph601520","ruspb60152","assg601140","astw601140","krsejong601330","krsl601330","mx60171","ngab60","sari601330","astwchunghwa3060","asmykl60209","asthmg60209","auqu12022320","usml1202604","usva12022320","ashanoi12022320","ashk12022320","cano1202604","euhesse12022320","eulodon12022320","eumadrid12022320","eupr12022320","itlom12022320","jpnew1202604","usca12022320","usin12022320","usnew1202604","usnewny1202604","uste12022320","asidja1202604","asph1202976","ruspb1202976","assg12022320","astw12022320","krsejong1202604","krsl1202604","mx1203348","ngab120","sari1202604","astwchunghwa601140","asmykl120409","asthmg120409","auqu3606480","usml3607560","usva3606480","astwchunghwa12022320","ashanoi3606480","ashk3606480","cano3607560","euhesse3606480","eulodon3606480","eumadrid3606480","eupr3606480","itlom3606480","jpnew3607560","usca3606480","usin3606480","usnew3607560","usnewny3607560","uste3606480","asidja3607560","asph3608640","ruspb3608640","assg3606480","astw3606480","krsejong3607560","krsl3607560","mx360972","ngab360","sari3607560","asmykl3601188","asthmg3601188","astwchunghwa3606480","brrj3060","usverzion3090","brrj601140","usverzion601710","brrj12022320","usverzion1203348","brrj3606480","usverzion3609720"],"label":["澳大利亞-昆士蘭","美國-馬里蘭州","美國-弗吉尼亞州","越南-河內","中國-香港","加拿大-安大略省","德國-黑森州","英國-倫敦","西班牙-馬德里","法國-巴黎","義大利-倫巴帝","日本-東京","美國-加利福尼亞州","美國-華盛頓","美國-新上架IP","美國-紐約","美國-德克薩斯州","印尼-雅加達","菲律賓-馬尼拉","俄羅斯-聖彼得堡","新加坡","中國-臺灣","韓國-世宗運營商","韓國-首爾","墨西哥-墨西哥","奈及利亞-阿布賈","沙烏地阿拉伯-利雅得","馬來西亞-吉隆坡","泰國-曼谷","澳大利亞-昆士蘭","美國-馬里蘭州","美國-弗吉尼亞州","越南-河內","中國-香港","加拿大-安大略省","德國-黑森州","英國-倫敦","西班牙-馬德里","法國-巴黎","義大利-倫巴帝","日本-東京","美國-加利福尼亞州","美國-華盛頓","美國-新上架IP","美國-紐約","美國-德克薩斯州","印尼-雅加達","菲律賓-馬尼拉","俄羅斯-聖彼得堡","新加坡","中國-臺灣","韓國-世宗運營商","韓國-首爾","墨西哥-墨西哥","奈及利亞-阿布賈","沙烏地阿拉伯-利雅得","臺灣-中華電信運營商","馬來西亞-吉隆坡","泰國-曼谷","澳大利亞-昆士蘭","美國-馬里蘭州","美國-弗吉尼亞州","越南-河內","中國-香港","加拿大-安大略省","德國-黑森州","英國-倫敦","西班牙-馬德里","法國-巴黎","義大利-倫巴帝","日本-東京","美國-加利福尼亞州","美國-華盛頓","美國-新上架IP","美國-紐約","美國-德克薩斯州","印尼-雅加達","菲律賓-馬尼拉","俄羅斯-聖彼得堡","新加坡","中國-臺灣","韓國-世宗運營商","韓國-首爾","墨西哥-墨西哥","奈及利亞-阿布賈","沙烏地阿拉伯-利雅得","臺灣-中華電信運營商","馬來西亞-吉隆坡","泰國-曼谷","澳大利亞-昆士蘭","美國-馬里蘭州","美國-弗吉尼亞州","臺灣-中華電信運營商","越南-河內","中國-香港","加拿大-安大略省","德國-黑森州","英國-倫敦","西班牙-馬德里","法國-巴黎","義大利-倫巴帝","日本-東京","美國-加利福尼亞州","美國-華盛頓","美國-新上架IP","美國-紐約","美國-德克薩斯州","印尼-雅加達","菲律賓-馬尼拉","俄羅斯-聖彼得堡","新加坡","中國-臺灣","韓國-世宗運營商","韓國-首爾","墨西哥-墨西哥","奈及利亞-阿布賈","沙烏地阿拉伯-利雅得","馬來西亞-吉隆坡","泰國-曼谷","臺灣-中華電信運營商","巴西-里約熱內盧","美國-Verizon運營商","巴西-里約熱內盧","美國-Verizon運營商","巴西-里約熱內盧","美國-Verizon運營商","巴西-里約熱內盧","美國-Verizon運營商"],"countryCode":["AU","US","US","VN","CN","CA","DE","GB","ES","FR","IT","JP","US","US","US","US","US","ID","PH","RU","SG","CN","KR","KR","MX","NG","SA","MY","TH","AU","US","US","VN","CN","CA","DE","GB","ES","FR","IT","JP","US","US","US","US","US","ID","PH","RU","SG","CN","KR","KR","MX","NG","SA","TW","MY","TH","AU","US","US","VN","CN","CA","DE","GB","ES","FR","IT","JP","US","US","US","US","US","ID","PH","RU","SG","CN","KR","KR","MX","NG","SA","TW","MY","TH","AU","US","US","TW","VN","CN","CA","DE","GB","ES","FR","IT","JP","US","US","US","US","US","ID","PH","RU","SG","CN","KR","KR","MX","NG","SA","MY","TH","TW","BR","US","BR","US","BR","US","BR","US"],"quantity":"1 IP","duration":["30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","60 天","30 天","60 天","60 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","120 天","60 天","120 天","120 天","360 天","360 天","360 天","120 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","360 天","30 天","30 天","60 天","60 天","120 天","120 天","360 天","360 天"],"areaKey":["Australia","America","America","Asia","Asia","America","Europe","Europe","Europe","Europe","Europe","Asia","America","America","America","America","America","Asia","Asia","Europe","Asia","Asia","Asia","Asia","America","Africa","Asia","Asia","Asia","Australia","America","America","Asia","Asia","America","Europe","Europe","Europe","Europe","Europe","Asia","America","America","America","America","America","Asia","Asia","Europe","Asia","Asia","Asia","Asia","America","Africa","Asia","Asia","Asia","Asia","Australia","America","America","Asia","Asia","America","Europe","Europe","Europe","Europe","Europe","Asia","America","America","America","America","America","Asia","Asia","Europe","Asia","Asia","Asia","Asia","America","Africa","Asia","Asia","Asia","Asia","Australia","America","America","Asia","Asia","Asia","America","Europe","Europe","Europe","Europe","Europe","Asia","America","America","America","America","America","Asia","Asia","Europe","Asia","Asia","Asia","Asia","America","Africa","Asia","Asia","Asia","Asia","America","America","America","America","America","America","America","America"],"area":["大洋洲","美洲","美洲","亞洲","亞洲","美洲","歐洲","歐洲","歐洲","歐洲","歐洲","亞洲","美洲","美洲","美洲","美洲","美洲","亞洲","亞洲","歐洲","亞洲","亞洲","亞洲","亞洲","美洲","非洲","亞洲","亞洲","亞洲","大洋洲","美洲","美洲","亞洲","亞洲","美洲","歐洲","歐洲","歐洲","歐洲","歐洲","亞洲","美洲","美洲","美洲","美洲","美洲","亞洲","亞洲","歐洲","亞洲","亞洲","亞洲","亞洲","美洲","非洲","亞洲","亞洲","亞洲","亞洲","大洋洲","美洲","美洲","亞洲","亞洲","美洲","歐洲","歐洲","歐洲","歐洲","歐洲","亞洲","美洲","美洲","美洲","美洲","美洲","亞洲","亞洲","歐洲","亞洲","亞洲","亞洲","亞洲","美洲","非洲","亞洲","亞洲","亞洲","亞洲","大洋洲","美洲","美洲","亞洲","亞洲","亞洲","美洲","歐洲","歐洲","歐洲","歐洲","歐洲","亞洲","美洲","美洲","美洲","美洲","美洲","亞洲","亞洲","歐洲","亞洲","亞洲","亞洲","亞洲","美洲","非洲","亞洲","亞洲","亞洲","亞洲","美洲","美洲","美洲","美洲","美洲","美洲","美洲","美洲"],"durationOrder":[720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,720,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,1440,720,1440,1440,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,2880,1440,2880,2880,8640,8640,8640,2880,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,8640,720,720,1440,1440,2880,2880,8640,8640],"total":[6.0,6.0,6.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,7.0,8.0,8.0,8.0,9.0,9.0,9.0,9.0,9.0,9.0,9.0,11.0,11.0,11.4,11.4,11.4,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,13.3,15.2,15.2,15.2,17.1,17.1,17.1,17.1,17.1,17.1,17.1,19.0,20.9,20.9,22.32,22.32,22.32,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,26.04,29.76,29.76,29.76,33.48,33.48,33.48,33.48,33.48,33.48,33.48,36.1,40.9,40.9,64.8,64.8,64.8,70.68,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,75.6,86.4,86.4,86.4,97.2,97.2,97.2,97.2,97.2,97.2,97.2,118.8,118.8,205.2,7.0,10.0,13.3,19.0,26.04,37.2,75.6,108.0],"unit":["$6.00/IP","$6.00/IP","$6.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$7.00/IP","$8.00/IP","$8.00/IP","$8.00/IP","$9.00/IP","$9.00/IP","$9.00/IP","$9.00/IP","$9.00/IP","$9.00/IP","$9.00/IP","$11.00/IP","$11.00/IP","$11.40/IP","$11.40/IP","$11.40/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$13.30/IP","$15.20/IP","$15.20/IP","$15.20/IP","$17.10/IP","$17.10/IP","$17.10/IP","$17.10/IP","$17.10/IP","$17.10/IP","$17.10/IP","$19.00/IP","$20.90/IP","$20.90/IP","$22.32/IP","$22.32/IP","$22.32/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$26.04/IP","$29.76/IP","$29.76/IP","$29.76/IP","$33.48/IP","$33.48/IP","$33.48/IP","$33.48/IP","$33.48/IP","$33.48/IP","$33.48/IP","$36.10/IP","$40.90/IP","$40.90/IP","$64.80/IP","$64.80/IP","$64.80/IP","$70.68/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$75.60/IP","$86.40/IP","$86.40/IP","$86.40/IP","$97.20/IP","$97.20/IP","$97.20/IP","$97.20/IP","$97.20/IP","$97.20/IP","$97.20/IP","$118.80/IP","$118.80/IP","$205.20/IP","$7.00/IP","$10.00/IP","$13.30/IP","$19.00/IP","$26.04/IP","$37.20/IP","$75.60/IP","$108.00/IP"],"soldOut":[false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,false,true,true,true,true,true,true,true,true]}},
  {"id":"ai","name":"AI 專線代理","eyebrow":"AI DEDICATED LINE","description":"面向 AI 應用與模型 API 的網路接入。","plans":{"id":["usgemini30900","usgemini601710","usgemini1203348","usgemin3609720"],"label":"美國-AI最佳化線路","countryCode":"US","quantity":"1 IP","duration":["30 天","60 天","120 天","360 天"],"areaKey":"America","area":"美洲","durationOrder":[720,1440,2880,8640],"total":[9.0,17.1,33.48,97.2],"unit":["$9.00/IP","$17.10/IP","$33.48/IP","$97.20/IP"],"soldOut":false}},
  {"id":"live","name":"直播專線","eyebrow":"LIVE CONNECTION","description":"面向直播場景的 IP 方案，按地區與使用期限選擇配置。","plans":{"id":["jplive30","mylive30","sglive30","twlivechunghwa30","uklive30","uslive30","jplive60","mylive60","sglive60","twlivechunghwa60","uklive60","uslive60","jplive120","mylive120","sglive120","twlivechunghwa120","uklive120","uslive120","jplive360","mylive360","sglive360","twlivechunghwa360","uklive360","uslive360"],"label":["日本-直播線路","馬來西亞-直播線路","新加坡-直播線路","臺灣-中華電信直播線路","英國-直播線路","美國-直播線路","日本-直播線路","馬來西亞-直播線路","新加坡-直播線路","臺灣-中華電信直播線路","英國-直播線路","美國-直播線路","日本-直播線路","馬來西亞-直播線路","新加坡-直播線路","臺灣-中華電信直播線路","英國-直播線路","美國-直播線路","日本-直播線路","馬來西亞-直播線路","新加坡-直播線路","臺灣-中華電信直播線路","英國-直播線路","美國-直播線路"],"countryCode":["JP","MY","SG","TW","GB","US","JP","MY","SG","TW","GB","US","JP","MY","SG","TW","GB","US","JP","MY","SG","TW","GB","US"],"quantity":"1 IP","duration":["30 天","30 天","30 天","30 天","30 天","30 天","60 天","60 天","60 天","60 天","60 天","60 天","120 天","120 天","120 天","120 天","120 天","120 天","360 天","360 天","360 天","360 天","360 天","360 天"],"areaKey":["Asia","Asia","Asia","Asia","Europe","America","Asia","Asia","Asia","Asia","Europe","America","Asia","Asia","Asia","Asia","Europe","America","Asia","Asia","Asia","Asia","Europe","America"],"area":["亞洲","亞洲","亞洲","亞洲","歐洲","美洲","亞洲","亞洲","亞洲","亞洲","歐洲","美洲","亞洲","亞洲","亞洲","亞洲","歐洲","美洲","亞洲","亞洲","亞洲","亞洲","歐洲","美洲"],"durationOrder":[720,720,720,720,720,720,1440,1440,1440,1440,1440,1440,2880,2880,2880,2880,2880,2880,8640,8640,8640,8640,8640,8640],"total":[36.0,36.0,36.0,36.0,36.0,36.0,68.0,68.0,68.0,68.0,68.0,68.0,134.0,134.0,134.0,134.0,134.0,134.0,389.0,389.0,389.0,389.0,389.0,389.0],"unit":["$36.00/IP","$36.00/IP","$36.00/IP","$36.00/IP","$36.00/IP","$36.00/IP","$68.00/IP","$68.00/IP","$68.00/IP","$68.00/IP","$68.00/IP","$68.00/IP","$134.00/IP","$134.00/IP","$134.00/IP","$134.00/IP","$134.00/IP","$134.00/IP","$389.00/IP","$389.00/IP","$389.00/IP","$389.00/IP","$389.00/IP","$389.00/IP"],"soldOut":false}},
  {"id":"datacenter","name":"資料中心代理","eyebrow":"DATACENTER PROXIES","description":"透過資料中心網路建立連線，適用於授權自動化任務和常規資料訪問。","plans":{"id":["br1","ca1","fr1","ge1","it1","sp1","th1","uk1","us1","br2","ca2","fr2","ge2","it2","sp2","th2","uk2","us2"],"label":["巴西","加拿大","法國","德國","義大利","西班牙","泰國","英國","美國","巴西","加拿大","法國","德國","義大利","西班牙","泰國","英國","美國"],"countryCode":["BR","CA","FR","DE","IT","ES","TH","GB","US","BR","CA","FR","DE","IT","ES","TH","GB","US"],"quantity":"1 IP","duration":["30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天","90 天","90 天","90 天","90 天","90 天","90 天","90 天","90 天","90 天"],"areaKey":["South America","North America","Europe","Europe","Europe","Europe","Asia","Europe","America","South America","North America","Europe","Europe","Europe","Europe","Asia","Europe","America"],"area":["南美洲","北美洲","歐洲","歐洲","歐洲","歐洲","亞洲","歐洲","美洲","南美洲","北美洲","歐洲","歐洲","歐洲","歐洲","亞洲","歐洲","美洲"],"durationOrder":[720,720,720,720,720,720,720,720,720,2160,2160,2160,2160,2160,2160,2160,2160,2160],"total":[0.55,0.55,0.55,0.55,0.55,0.55,0.55,0.55,0.55,1.5,1.5,1.5,1.5,1.5,1.5,1.5,1.5,1.5],"unit":["$0.55/IP","$0.55/IP","$0.55/IP","$0.55/IP","$0.55/IP","$0.55/IP","$0.55/IP","$0.55/IP","$0.55/IP","$1.50/IP","$1.50/IP","$1.50/IP","$1.50/IP","$1.50/IP","$1.50/IP","$1.50/IP","$1.50/IP","$1.50/IP"],"soldOut":false}},
  {"id":"static-daily","name":"靜態住宅日租","eyebrow":"DAILY RESIDENTIAL","description":"按地區與有效期選擇日租靜態住宅套餐，檢視連線資訊和到期時間。","plans":{"id":["usindianaoneday-10","usindianaoneday-25","usindianaoneday-65","usindianaoneday-180","usindianaoneday-450","usindianaoneday-1000"],"label":"美國-一天","countryCode":"US","quantity":["10 IP","25 IP","65 IP","180 IP","450 IP","1000 IP"],"duration":"1 天","areaKey":"America","area":"美洲","durationOrder":24,"total":[5.0,11.0,24.7,57.6,121.5,180.0],"unit":["$0.50/IP","$0.44/IP","$0.38/IP","$0.32/IP","$0.27/IP","$0.18/IP"],"soldOut":false}},
  {"id":"unlimited","name":"動態不限量","eyebrow":"BANDWIDTH PLANS","description":"按頻寬檔位與使用時長選擇套餐，透過 Unlimited KEY 管理代理配置。","plans":{"id":["unlimited-trial","unlimited-oneday-300","unlimited-oneday-400","unlimited-oneday-500","unlimited-oneday-600","unlimited-oneday-700","unlimited-oneday-800","unlimited-oneday-900","unlimited-oneday-200","unlimited-oneday-1000","unlimited-week-200","unlimited-week-300","unlimited-week-400","unlimited-week-500","unlimited-week-600","unlimited-week-700","unlimited-week-800","unlimited-week-900","unlimited-week-1000","unlimited-15-200","unlimited-15-300","unlimited-15-400","unlimited-15-500","unlimited-30-200","unlimited-15-600","unlimited-15-700","unlimited-30-300","unlimited-15-800","unlimited-15-900","unlimited-15-1000","unlimited-30-400","unlimited-30-500","unlimited-30-600","unlimited-30-700","unlimited-30-800","unlimited-30-900","unlimited-30-1000"],"label":"","quantity":["200M 頻寬","300M 頻寬","400M 頻寬","500M 頻寬","600M 頻寬","700M 頻寬","800M 頻寬","900M 頻寬","200M 頻寬","1000M 頻寬","200M 頻寬","300M 頻寬","400M 頻寬","500M 頻寬","600M 頻寬","700M 頻寬","800M 頻寬","900M 頻寬","1000M 頻寬","200M 頻寬","300M 頻寬","400M 頻寬","500M 頻寬","200M 頻寬","600M 頻寬","700M 頻寬","300M 頻寬","800M 頻寬","900M 頻寬","1000M 頻寬","400M 頻寬","500M 頻寬","600M 頻寬","700M 頻寬","800M 頻寬","900M 頻寬","1000M 頻寬"],"duration":["1 小時","1 天","1 天","1 天","1 天","1 天","1 天","1 天","1 天","1 天","7 天","7 天","7 天","7 天","7 天","7 天","7 天","7 天","7 天","15 天","15 天","15 天","15 天","30 天","15 天","15 天","30 天","15 天","15 天","15 天","30 天","30 天","30 天","30 天","30 天","30 天","30 天"],"areaKey":"","area":"","durationOrder":[1,24,24,24,24,24,24,24,24,24,168,168,168,168,168,168,168,168,168,360,360,360,360,720,360,360,720,360,360,360,720,720,720,720,720,720,720],"total":[15.0,288.0,304.0,322.0,334.0,347.0,358.0,362.0,365.0,368.0,854.0,910.0,1008.0,1120.0,1204.0,1260.0,1309.0,1372.0,1414.0,1470.0,1740.0,2010.0,2190.0,2190.0,2370.0,2505.0,2580.0,2595.0,2700.0,2805.0,3180.0,3600.0,3960.0,4260.0,4470.0,4740.0,4920.0],"unit":["$15.00/小時","$288.00/天","$304.00/天","$322.00/天","$334.00/天","$347.00/天","$358.00/天","$362.00/天","$365.00/天","$368.00/天","$122.00/天","$130.00/天","$144.00/天","$160.00/天","$172.00/天","$180.00/天","$187.00/天","$196.00/天","$202.00/天","$98.00/天","$116.00/天","$134.00/天","$146.00/天","$73.00/天","$158.00/天","$167.00/天","$86.00/天","$173.00/天","$180.00/天","$187.00/天","$106.00/天","$120.00/天","$132.00/天","$142.00/天","$149.00/天","$158.00/天","$164.00/天"],"soldOut":false}},
  {"id":"short","name":"短效住宅","eyebrow":"SHORT-TERM RESIDENTIAL","description":"按 IP 數量額度選購併生成短效住宅代理，檢視生成記錄及到期時間。","plans":{"id":["short1","short2","short3","short4","short5","short6","short7"],"label":"","quantity":["60 IP 額度","300 IP 額度","800 IP 額度","2000 IP 額度","8000 IP 額度","40000 IP 額度","200000 IP 額度"],"duration":"以實際套餐有效期為準","areaKey":"","area":"","durationOrder":0,"total":[6.0,24.0,48.0,100.0,320.0,1200.0,4000.0],"unit":["$0.10/IP","$0.08/IP","$0.06/IP","$0.05/IP","$0.04/IP","$0.03/IP","$0.02/IP"],"soldOut":false}}
];
 // Expand the local snapshot once. Live catalogues already contain ordinary plan objects.
 for (const product of products) {
  if (Array.isArray(product.plans)) continue;
  const columns = Object.entries(product.plans);
  product.plans = product.plans.id.map((_, i) => Object.fromEntries(
   columns.map(([key, value]) => [key, Array.isArray(value) ? value[i] : value])
  ));
 }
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
  if (product.id === 'unlimited') return '頻寬檔位';
  if (['dynamic', 'mobile'].includes(product.id)) return '套餐流量';
  return '套餐數量';
 }
 function chosenDuration() {
  if (!selected.plan) return '—';
  return selected.product.id === 'unlimited' && isTrial(selected.plan) && selected.quantity > 1
   ? selected.plan.durationOrder * selected.quantity + ' 小時' : selected.plan.duration;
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
   status.textContent = '已更新所選套餐。';
  }

  for (const tiers of groups.values()) {
   const sorted = plansByBandwidth(tiers);
   const available = sorted.filter(plan => !plan.soldOut);
   const initial = available.find(plan => plan.id === selected.plan.id) || available[0] || sorted[0];
   const card = { plan:initial, quantity:initial.id === selected.plan.id ? selected.quantity : 1 };
   const trial = isTrial(initial);
   const title = trial ? '試用' : initial.duration;
   const units = trial ? ['小時', '小時'] : ['天', '天'];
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
   part(tierHeader, 'span', '', '頻寬');
   const rate = part(tierHeader, 'strong', 'ws-bandwidth-rate');
   const chips = [];
   let hours, hoursUnit, decrease, increase, slider, sliderTrack;

   if (!fixedTrial) {
    const group = part(controls, 'div', 'ws-bandwidth-chips');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', title + ' · ' + '頻寬');
    for (const plan of sorted) {
     const mbps = bandwidthMbps(plan);
     const chip = part(group, 'button', 'ws-bandwidth-chip', mbps === null ? plan.quantity : mbps + 'M');
     chip.type = 'button';
     chip.disabled = plan.soldOut;
     chip.setAttribute('aria-label', displayQuantity(selected.product, plan) + (plan.soldOut ? ' · ' + '已售罄' : ''));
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
     slider.setAttribute('aria-label', title + ' · ' + '調整頻寬');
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
    decrease.setAttribute('aria-label', '減少試用時長');
    increase.setAttribute('aria-label', '增加試用時長');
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
    overview.textContent = plan.soldOut ? '已售罄' : bandwidth + ' · ' + plan.unit;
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
  $('#purchase-plan-legend').textContent = traffic ? '選擇流量套餐' : '選擇套餐';
  const planNote = $('#purchase-plan-note');
  if (!planNote.dataset.defaultText) planNote.dataset.defaultText = planNote.textContent;
  planNote.textContent = bandwidth ? '流量不限量。選中套餐後可調整頻寬或試用時長。'
   : traffic ? '每檔套餐的流量以 GB 顯示。'
   : planNote.dataset.defaultText;
  $('#purchase-config-quantity-label').textContent = label;
  $('#purchase-summary-package-label').textContent = bandwidth ? '所選頻寬' : traffic ? label : '所選套餐';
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
  $('#purchase-plan-count').textContent = bandwidth ? '' : '當前顯示 ' + visiblePlans.length + ' 項 · 全部 ' + product.plans.length + ' 項';
  quantityField.value = String(selected.quantity);
  $('#purchase-quantity-field').hidden = bandwidth || quantityLimit(product,plan) === 1;
  $('#purchase-quantity-label').textContent = '購買數量';
  options.replaceChildren();
  if (bandwidth) renderBandwidthPlans(areaPlans);
  else visiblePlans.forEach(item => {
   const label = document.createElement('label'), input = document.createElement('input'), body = document.createElement('span'), title = document.createElement('strong'), quantity = document.createElement('span'), price = document.createElement('b'), condition = document.createElement('small');
   label.className = 'ws-purchase-plan-option'; label.dataset.selected = String(item.id === plan.id);
   input.type = 'radio'; input.name = 'purchase-plan'; input.id = 'purchase-plan-' + item.id; input.value = item.id; input.checked = item.id === plan.id;
   input.disabled = item.soldOut;
   renderPlanTitle(title, item, traffic ? quantityLabel(product) : '套餐');
   quantity.textContent = displayQuantity(product, item);
   price.textContent = item.soldOut ? '已售罄' : money(item.total); condition.textContent = item.unit + ' · ' + item.duration;
   body.className = 'ws-purchase-plan-option-body'; body.append(title, quantity, condition); label.append(input, body, price); options.append(label);
   input.addEventListener('change', () => { if (input.checked && !item.soldOut) { selected = { product, plan: item, quantity:perIP.has(product.id) ? selected.quantity : 1 }; render(); $('#purchase-plan-' + item.id)?.focus(); updateUrl(false); status.textContent = '已更新所選套餐。'; } });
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
  status.textContent = change.push ? '已更新產品與套餐參考。' : '';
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
