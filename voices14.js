'use strict';
// A separate, read-only view of the current question. Each speaker belongs to one
// of the twelve CityLens districts. Neither the simulation nor its RNG is used.
const HarborVoices=(()=>{
 const places='港校岸街市银家厂仓渡医桥';
 function read(spec){
  const [who,line]=spec.split(' ');
  return {zone:places.indexOf(who[0]),who:who.slice(1),line};
 }
 const lines=text=>text.split('|').map(read);
 const stories=new Map();
 function scene(title,text){
  stories.set(title,lines(text));
 }
 // 2030–33. People with a stake in the same decision need not agree.
 scene('谁来修无人吊机？','厂电工 我会修，厂家肯让我拆吗？|港吊机司机 我这徒弟才刚出师呢。|仓货主 夜里坏了，谁来修？|街五金店主 以后谁来买零件？');
 scene('夜班工人怎么回家？','港理货员 下了夜班，还能赶上公交吗？|桥公交司机 再跑一趟，我几点回家？|街面馆老板 夜班要是没了，我还开到几点？|家工人家属 走回来，天都快亮了。');
 scene('邻港来招吊机司机了','渡吊机司机 票买好了，还是舍不得走。|港工头 老吴也走了，谁来带新人？|家司机的孩子 爸爸周末还回来吗？');
 scene('修旧码头，还是搬到高处？','港老码头工 水退了，电缆还能用吗？|岸住户 码头能搬，我家可搬不走。|厂电工 这回得把电箱垫高点。|仓货主 我那几箱茶可别泡了水。');
 scene('医院和码头，先给谁通电？','医护士 新病房的床都铺好了。|仓冷库工 今晚要是断电，鱼怎么办？|厂电工 两头一起开，准得跳闸。|港船长 错过这趟潮，还得再等。');
 scene('家长上夜班，谁来接孩子？','家小女孩 今天还是我最后一个走吗？|港夜班工人 少了夜班费，房租怎么办？|校托儿所老师 我也得回家接孩子呀。|厂检修工 要能托到下班，我就回去。');
 scene('邻港也开始裁员了','渡通勤工 那边也裁人，我还去吗？|校技校老师 又有人来问学费了。|港工头 两边都换机器，往哪儿走？');
 scene('工人想学维修，孩子谁来带？','校技校老师 教室隔壁正好有间空屋。|家孩子的爸爸 上课能带着闺女吗？|厂女工 白天上班，晚上谁接娃？');
 scene('吊机坏了，厂家下周才来','厂电工 就一根线，偏偏不能拆。|港船长 等到下周？货主可不答应。|校实训老师 这机器能让学生拆一次吗？');
 scene('电网接通了，谁来检修？','厂电工 多带个徒弟，夜里能换班。|校待业学员 学完能进厂吗？|医护士 停电那次，全靠老陈赶来。');
 scene('把候车室改成夜校吗？','校夜校老师 桌椅好找，实训机从哪来？|渡船员 下了船，正好能赶上课。|家家长 要是不收学费，我也报名。');
 scene('要不要增开夜校班？','桥公交司机 夜校几点散？我好等他们。|校学员 白天得挣钱，晚上我能来。|厂老师傅 光看书不行，得上手修。');
 scene('谁来教工人修新吊机？','厂老电工 图纸看得懂，教人我可没试过。|校学员 真想跟师傅去修一次。|港值班员 师傅去上课，谁来值夜？');
 scene('维修厂先招谁？','渡邻港学徒 我每天坐早船也能赶到。|厂老师傅 有了订单，才养得起徒弟。|家待业青年 我就住厂门口，还排不上吗？');
 scene('旧码头又进水了，谁来修泵？','岸住户 水都漫到我家门口了。|厂钳工 修泵我能干，缺个帮手。|港值班员 泵一停，整夜都得守着。');
 scene('老街拆迁，租户住哪儿？','岸老租户 租了二十年，搬去哪儿呢？|街裁缝 客人还找得到我吗？|家学生 搬家还要转学吗？');
 scene('市里急需一笔钱','市财政局职员 卖了地，明年再缺钱呢？|仓仓管员 这仓库修一修还能用。|岸老街住户 别把河边那条路也围了。');
 scene('市里下月的工资还没着落','医社区护士 下个月工资能按时发吗？|市出纳 发薪日可不会往后挪。|岸宿舍住户 真卖了地，我们搬哪儿？');
 scene('西岸建堆场还是职工住房？','仓货车司机 能多块空地，掉头就方便了。|家港口工人 住得近，能多睡一个钟头。|岸沿街住户 货车夜里还得从这儿过吗？');
 scene('学徒住不起附近的房子','厂学徒 工资一发，先交掉大半房租。|家合租室友 再住一个人，床往哪放？|校实训老师 别因为房租就不来上课了。');
 scene('技校附近的旧厂房怎么用？','校技校学生 要是能住校就好了。|仓仓管员 那栋楼放机器正合适。|街小吃店主 学生都搬走了，午饭卖给谁？');
 scene('旧宿舍还让工人住吗？','家老船工 船厂关了，宿舍也保不住吗？|仓冷库老板 这地方运鱼倒是近。|岸老邻居 我还认得门框上孩子的身高。');
 scene('补贴花完了，房租还在涨','家租客 补贴还没捂热就交了租。|街杂货店主 老顾客又搬走了一家。|岸带娃的租户 再搬远点，上学就得倒车了。');
 scene('河边的空地怎么用？','岸住户 总得给孩子留块玩儿的地。|仓货站老板 靠河装货，能少跑好几趟。|家新婚夫妇 这里的房子我们买得起吗？');
 scene('货箱堆上了街，附近居民要求搬走货箱','街早餐店主 门都被箱子堵上了。|仓叉车司机 我倒想挪，往哪儿挪？|岸老街住户 这条街还让人走吗？');
 scene('能赶上航线验收吗？','港船长 错过这趟，明年得换港了。|市预算员 钱只够修条铁路，别处怎么办？|厂维修工 船走了，还有机器给我修吗？');
 scene('货车到了，码头却卸不过来','桥货车司机 路通了，进港还得排队。|港装卸工 车越排越长，人还是这么多。|仓货主 再等下去，仓租又要多交。');
 scene('卖地的钱还剩一笔','岸搬迁户 搬家这笔钱，能报销吗？|仓货主 铁路要是通了，运费能省点。|市出纳 总得留点钱防台风吧。');
 scene('第一批新房分给谁？','家申请人 名单上有我家的名字吗？|厂外地技工 有地方住，我就留下来。|岸租户 抽签的话，大家都有机会。');
 scene('仓库工人要求签长期合同','仓搬运工 按天算钱，生病就没收入。|港船员 货堵在仓库，船也走不了。|家工人家属 要能签长约，才敢要孩子。');
 // 2034–37. Work, family and a place to live.
 scene('新一轮招工开始了','港求职者 今天还招没证的吗？|家老工友 先挣到这个月的房租再说。|校实训老师 学会修机器，多条出路。');
 scene('技校在招维修学员','校新学员 好多年没坐过课桌了。|厂老师傅 拆得快没用，还得装得回去。|家工人家属 这段时间就靠我那份工资了。');
 scene('邻港招人安装设备','渡安装工 我把机器装好，活就干完了。|港老工友 机器学会了，我还干什么？|家孩子 妈妈回来时，我都睡着了。');
 scene('老同事来招人了','渡老同事 还是跟熟人搭班放心。|家林川的家人 每天过海，得花多少船钱？|港理货员 老班组还留着我的位置吗？');
 scene('老师傅要退休了','厂老师傅 工具跟了我一辈子，舍不得。|校学徒 他那手绝活，我还没学会。|仓老同事 仓库倒还缺个人看门。');
 scene('当学徒还是先挣钱？','厂老师傅 只要肯学，我就愿意教。|家学徒家属 学徒工资够交房租吗？|渡拆机工 那边拆完机器，我也得找活。');
 scene('要卖掉家里的车吗？','桥早班工人 坐头班车，来得及上工吗？|家家里人 卖了车，能多撑几个月。|校学员 学门手艺，以后再买辆车。');
 scene('和工友开店，还是先挣一笔钱？','厂修理工 多接几笔活，工具钱就回来了。|家家里人 那笔钱原本是留着买房的。|港设备主管 我只认能按时交活的师傅。|街店主 开张容易，老顾客不好找。');
 scene('要代表工友谈合同吗？','厂老工友 谁愿意第一个签字？|家夜班工人 夜班一撤，房贷可不会少。|港工头 公司真要外包，工人怎么办？');
 scene('夜班只留一个人？','港夜班工人 轮着来，大家都有份工钱。|厂维修工 一个人怎么扛得住整夜抢修？|家工人家属 我倒盼他夜里能回家。');
 scene('去邻港带队，还是留在本地？','渡车队司机 那边缺人，咱们一起走？|港工友 熟手走了，夜班谁来顶？|家林川的家人 这回得离家多久？');
 scene('领班只招一个人','厂老工人 电脑知道我修过多少台吗？|港应聘者 这次就一个名额啊。|家同事家属 当上领班，工资能多点吧？');
 scene('夜班津贴快没了','港清点员 扫一下就数完了，真快啊。|家夜班工人 那笔津贴刚好够孩子交饭钱。|街夜宵摊主 夜班没了，我卖给谁？');
 scene('开车接送工友吗？','桥搭车工友 油钱我也出一份。|家远郊住户 赶不上早班，活就没了。|厂值班工人 晚点收工，还能等我吗？');
 scene('要不要跟工友合伙开店？','厂合伙人 工具我有，店租咱俩平摊？|家林川的家人 房租下个月就得交啊。|港签约工 签约金好拿，明年的工资呢？|街店主 头一年最怕接不到单。');
 scene('码头对面有间店面出租','街隔壁店主 这儿来来往往的都是熟客。|厂工友 咱们自己接单，敢不敢？|家林川的家人 店租和房租可得一起交。');
 scene('新设计卖给谁？','厂老技工 这刹车能救人，值得试试。|港采购员 样机都没有，我怎么敢买？|家家里人 要是做不出来，钱就白花了。');
 scene('以后由电脑安排加班','港加班工人 电脑知道我缺这笔钱吗？|家孩子 那爸爸能回来吃晚饭吗？|厂工友 要不，咱们自己接活？');
 scene('接手师傅的维修店吗？','厂老师傅 老客户认的是手艺。|街熟客 往后我这机器找谁修？|家林川的家人 先问清楚还要垫多少材料费。');
 scene('要不要接下夜间维修？','厂维修工 夜里出活，谁跟我搭班？|港船员 半夜坏了也能叫到人吗？|家工友家属 设备押金能退吗？');
 scene('师傅的老客户交给谁？','厂老师傅 这些电话，可别弄丢了。|街老客户 我还是想找熟人修。|家工友家属 有了客户，开店就有底了。');
 scene('要续租，还是买房？','家林川的家人 孩子不想再搬一次家了。|银信贷员 还得算算每月能剩多少钱。|港工友 万一码头裁人，月供怎么办？');
 scene('今天要交首付吗？','家家里人 交完首付，还剩多少应急钱？|银信贷员 房贷可要还好多年。|街房产中介 钥匙就在这儿，再看看？');
 scene('旧楼翻修好了','岸老租户 终于不用拿盆接雨了。|家新住户 帮着打扫楼道，能省点钱。|街店主 老街的灯又亮起来了。');
 scene('住在渡口旁，还是租远一点？','渡通勤工 住得近，早晨能多睡会儿。|家家里人 租远一点，能省多少？|桥班车司机 末班车可不等人。');
 scene('买房还能省下仓库租金？','厂合伙人 工具终于有地方放了？|家林川的家人 储藏室也算在房价里吗？|仓库管员 退租前，货架也得搬走。');
 scene('卖了车，住哪儿方便？','桥通勤工 走半小时才到车站，够呛。|校附近租客 从这儿到车站就几步路。|家家里人 下雨天可就想起那辆车了。');
 scene('继续长租，还是找人合租？','家孩子 要和别人住一间吗？|银信贷员 这笔借款没批下来。|桥通勤工 搬远了，又得早起。|街房东 这次能一口气租五年吗？');
 // 2038–41. Try to make the cost on the other side of a deal audible.
 scene('明年改造码头，钱从哪儿来？','银信贷员 船要是少了，拿什么还钱？|港小股东 再来个股东，谁说了算？|厂维修工 旧吊机还能撑几年？');
 scene('设备商想入股','厂设备商 机器我出，股份怎么算？|港装卸工 机器进了港，我去哪儿？|银投资人 他们愿意让出多少股份？');
 scene('要不要向新股东筹钱？','市市民代表 市里要是入股，能保住工作吗？|银信贷员 不裁人，我就好谈利息了。|港老股东 还要给新股东让几个座位？');
 scene('银行提高了贷款利率','银信贷员 借得起，也得还得起。|厂车间主任 今年又买不成新设备了吗？|港小股东 现在卖股，价钱太低了。');
 scene('买新设备还是拆旧机？','厂老师傅 拆了那台，备件倒是够了。|港吊机司机 忙的时候，少一台都不行。|银小股东 拿股份换设备，值吗？');
 scene('船东愿意出钱扩建','港船长 他出钱，以后都得让他先靠？|仓货主 我那船鲜货可等不起。|厂工程师 有钱就能建新泊位了。');
 scene('外包还得付多少补偿？','厂工会代表 还好当年把补偿写进合同了。|家工人家属 拿完补偿，下一份活在哪儿？|港经理 一下子得拿出这么多钱啊。');
 scene('谁来改造码头？','厂本地技工 我们也能装，就是要些时间。|港船长 明年我能准时靠港吗？|校实训老师 这回能带上学生吗？');
 scene('要不要用林川的样机？','厂合作社工人 那台样机，我们熬了多少夜。|港吊机司机 先让我上机试一趟吧。|家工友家属 这回能把垫的钱挣回来吗？');
 scene('设备厂商想接管装卸','厂维修工 我连这台机器的脾气都熟了。|家工人家属 换了老板，还留老工人吗？|港调度员 装卸也归厂家，出了事找谁？');
 scene('改造以后，谁来操作新设备？','校技校生 招新人，还是只要熟手？|厂老师傅 给我点时间，我也学得会。|港工头 别等设备到了才找人。');
 scene('林川的合作社来投标了','厂合作社工人 有了股份，以后能分红吗？|家工友家属 要是拿股份抵工钱，家里怎么办？|港老股东 工友也要来开股东会了？');
 scene('老船厂想续签维修合同','厂夜班技工 半夜出勤，怎么算工钱？|港船员 叫得到师傅，我就敢签。|街船厂采购 还是找老熟人修，心里踏实。');
 scene('今晚能签下长期合同吗？','港船长 我得赶在涨潮前定下来。|仓仓管员 签下长约，我就敢多招人了。|街快餐店主 这批船能常来就好了。');
 scene('潮水退了，浮吊进不了港','港水手 这水太浅，船底要搁住了。|厂老工人 今晚还差人吗？我能来。|仓货主 货都齐了，就等开船。');
 scene('两座港口争租一台浮吊','港浮吊船长 两边都催我开船。|厂夜班工人 租船的钱，够雇多少人啊？|仓货主 错过验收，我的货怎么办？');
 scene('运力够了，还要花钱吗？','港工头 这回能给工人签长约了吧？|厂技工 趁有空，把设备保养一下。|银小股东 够用了，留点钱周转吧。');
 scene('改在海上验收','港浮吊船员 直接开到锚地，倒省事了。|渡摆渡船长 今晚要我接几趟人？|厂夜班工人 回来的船也安排了吗？');
 scene('租来的设备到期了','港设备商 租期到了，续不续？|厂检修员 明天就验收，今天拆？|仓货主 设备拖走了，货还卸得完吗？');
 scene('投资人要求优先卸货','港船长 说好按顺序来，怎么又变了？|仓货主 他先卸，我这船鱼得等多久？|银股东 当初答应我的，可别忘了。');
 scene('员工想进董事会','厂工人代表 下次换机器，先听听我们吧。|港小股东 要是亏了，工人也一起担吗？|家工人家属 有股份，也得有工资啊。');
 scene('还完贷款，剩下的钱怎么用？','银信贷员 今天这笔钱能按时到账吗？|厂工程师 新系统还买不买？|港老股东 还完钱，还够买回股份吗？');
 scene('周家能拿回控股权吗？','港老股东 这几票，周家愿出多少钱？|厂老工人 换了老板，老合同还算数吗？|银会计 别把周转的钱都花了。');
 scene('先升级设备，还是让员工入股？','厂工人代表 我想知道下次会撤哪些岗位。|港调度员 隔海那边又换了新系统。|校实训老师 机器先到，工人来得及学吗？');
 scene('买回股份，还是多留点现金？','港小股东 这个价，下回可未必有。|银公司会计 下个月还要发工资呢。|厂维修工 备件的钱总得留够吧。');
 scene('工人想出钱买股份','厂工会代表 大伙凑了钱，谁替我们说话？|家工人家属 积蓄和工作都押在码头了。|港老股东 多个懂行的董事也好。');

 // Extra decisions, including both guarantee and household arrangements.
 const extra={
  law:'港装卸工 机器省下的钱，有我的份吗？|市预算员 少收了税，学校的钱从哪来？|街面馆老板 大伙手里有钱，才舍得下馆子。|厂工程师 多留点钱，下一批设备就有了。|家新手妈妈 要能分红，先把托费交了。',
  reserve:'市预算员 明年修码头，钱还够吗？|校校长 基金赚了钱，能办实训班吗？|岸老街住户 眼前这条路，谁来修啊？|银基金经理 我也没法保证年年都赚。',
  hearing:'银柜员 贷款收不回，储户的钱呢？|家租户 银行还肯借钱给我们买房吗？|市纳税人 银行亏了，得拿咱交的税补？|港财务经理 明年改造，恐怕还得借钱。',
  prep:'家孩子 放了学，我能和同学一起玩吗？|厂老师傅 有把旧钳子，我可以教他们。|校老师 有人陪着写作业就好了。|街家长 少做一天生意，少一天收入。',
  education:'家孩子 我也想去外面读书。|校班主任 孩子哪门课最需要帮忙？|银柜员 存成教育金，眼下可用不了。|港工友 我家也在攒首付，真难选。',
  staff:'厂装卸工 机器换得这么快，得有人替我们说句话。|港设备主管 买了股份，明年还有钱修吊机吗？|银小股东 再发新股，咱们占的份额就小了。|家周家人 送出去以后，咱家还能做主吗？',
  family:'港小股东 周家愿意卖，我倒想买点。|厂老工人 给咱们股份，真能分到钱吗？|银投资顾问 把家底都押在一个港口上？|家周家人 家里留点别的收入，也好。',
  tenant:'渡通勤工 那边有活，船票可得自己买。|家林川的家人 留点钱吧，房租月月都要交。|厂工友 互助会里，谁没活就帮谁。|港理货员 哪儿有活，我就去哪儿。',
  owner:'家林川的家人 每月还完贷，手里还能剩多少？|银信贷员 先看看每月能还多少。|厂工友 最怕没活干，房贷还得照还。|渡船员 去对岸挣钱，也得先买船票。',
  pledge:'家周家人 公司欠的钱，咱家也要还吗？|银信贷员 他愿意拿多少家产担保？|厂车间主任 能多接一笔订单就好了。|港小股东 有了担保，银行就肯借钱吗？',
  campaign:'市工作人员 上台说过的话，大家可记得。|家求职者 我想听听，工作到底在哪儿？|校夜校老师 带薪学技术，才有人能来。|港工头 船多了，工人才有活干。',
  ballot:'市选民 两份承诺，哪一份做得到？|港工友 这一票，我想投给能留住活的。|街面馆老板 港口要是忙，生意就好做了。|家家长 我想让孩子以后也能留下来。|厂老工人 换了机器，谁肯教我新手艺？',
 };
 for(const [k,v] of Object.entries(extra))extra[k]=lines(v);


 // Only facts already visible in this city. Prefer a new change to a standing condition.
 function neighbors(b,p,x,phase,t){
  const pool=[];
  const offer=(ok,s)=>{if(ok)pool.push(...lines(s))};
  const n=x.track.length;
  offer(p.bus&&!b.bus,'桥夜班司机 今天开始，得提前收车了。|家夜班工人 下班没公交，打车太贵了。');
  offer(!p.bus&&b.bus,'桥公交司机 终于能接上夜班的人了。');
  offer(!p.failed&&b.failed,'银老储户 换了银行，存折还管用吧？');
  offer(b.stage>p.stage,'市办事员 这笔维修费，还能批下来吗？');
  offer(b.serviceQuality<60,'医街坊 医生下班得早，我得请假去。');
  offer(b.level>p.level,'银信贷员 现在批贷款，我得再看仔细点。');
  offer(b.bankrupt>0,'街杂货店主 听说有人破产，我还敢赊账吗？');
  offer(b.sales>0,'家邻居 又有人卖房还债了。');
  offer(b.home>p.home+2,'岸租户 这房价，越攒越追不上。');
  offer(b.home<p.home-2,'银购房人 房价跌了，月供可没跟着降。');
  offer(b.waiting>0,'港水手 前面还有船，今晚能靠岸吗？');
  offer(b.shops<p.shops,'街理发师 隔壁的卷帘门又没拉起来。');
  offer(b.shops>p.shops,'街早餐店主 隔壁开张了，多备笼包子吧。');
  offer(b.jobs<p.jobs-45,'港装卸工 一起开工的老伙计越来越少了。');
  offer(b.jobs>p.jobs+50,'家求职者 这回招人，轮得到我吗？');
  offer(b.abroad>p.abroad+1,'渡售票员 去对岸上班的人又多了。');
  offer(b.cargo>p.cargo+8,'桥货车司机 这阵子一天得多跑好几趟。');
  offer(b.cargo<p.cargo-8,'仓搬运工 货少了，工钱也难挣了。');
  offer(b.auto===0&&n===1,'厂电工 吊机能自己转，还得有人修呀。');
  offer(b.land===1&&n===3,'家租户 首付少了点，总算有盼头了。');
  offer(x.training&&n===4,'校技校生 上课这几天，饭钱还得自己挣。');
  offer(x.apprentice&&n===4,'厂带教师傅 边学边挣，总算能顾上家了。');
  offer(b.dividend>0,'街菜贩 分红到账，今晚加个菜。');
  offer(b.union&&!p.union,'厂夜班工人 签下来了！这下能睡个好觉了。');
  offer(x.exclusive&&n===7,'家林川的家人 签约金只有一笔，不能当月薪。');
  offer(x.coop&&n>=7&&n<=9,'厂合作社工人 第一笔大单什么时候来呢？');
  offer(phase==='vote'&&x.union&&t>0,'厂工会会员 工会的意见我听，票我自己投。');
  offer(n===9&&x.promises?.includes('hire'),'港技工 当时借钱，可答应过不外包。');
  offer(n===10&&b.repair===-1,'厂老工人 装卸外包了，我得另找活了。');
  offer(n===11&&b.routeWin>0,'仓仓管员 签了长约，咱也能早做打算了。');
  offer(n===11&&b.routeWin<0,'港理货员 只有短单，明年还有活吗？');
  offer(x.lin?.owner&&t===1&&x.loan>0,'家林川的家人 每月还房贷，还得攒钱还借款。');
  offer(x.lin?.board&&t===1,'家林川的家人 还得在亲戚家住多久？');
  if(pool.length>=2)return pool;
  offer(b.level>0,'银买房人 现在贷款，得多带几份证明。');
  offer(b.fund<0,'市市民 市里还欠着债，钱从哪儿来？');
  offer(b.spend<95,'街饭馆老板 现在肯下馆子的人少了。');
  offer(b.spend>105,'街摊主 这几天生意好，早点出摊。');
  offer(!b.bus,'桥下班工人 要是能赶上公交就好了。');
  offer(b.abroad>=6,'渡通勤工 早班船上的熟面孔真多。');
  return pool
 }
 function hash(s){
  let a=2166136261;
  for(let i=0;i<s.length;i++)a=Math.imul(a^s.charCodeAt(i),16777619);
  return a>>>0
 }
 function choose(q,b,p){
  const {phase,title,x,t}=q;
  let key=phase;
  if(phase==='vote')key=t===0?'campaign':'ballot';
  if(phase==='mandate')key=t===2?'pledge':x.lin?.owner?'owner':'tenant';
  const base=(phase==='year'?stories.get(title):extra[key])||[];
  if(!base.length)return [];
  let a=hash([x.seed,x.track.length,t,phase,title].join('/'));
  const rand=()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296};
  const select=arr=>arr[Math.floor(rand()*arr.length)];
  const result=[];
  const unique=arr=>arr.filter(v=>!result.some(r=>r.zone===v.zone||r.who===v.who||r.line===v.line));
  function pick(arr){
   const choices=unique(arr);
   if(!choices.length)return false;
   result.push(select(choices));return true
  }
  pick(base);pick(base);
  const city=neighbors(b,p,x,phase,t);
  if(city.length&&rand()<.78)pick(city);
  if(rand()<.46)pick(base);
  return result
 }

 // Tiny original 16 × 16 portraits. Drawn once per occupation, in the map palette.
 const faces=new Map();
 function avatar(v){
  const key=v.who;
  if(faces.has(key))return faces.get(key);
  const h=hash(key),kid=/(小女孩|孩子|学生)$/.test(key),senior=/老工|老街|老师傅|老船|老电|老邻|老储|老技/.test(key);
  const gear=!kid&&!key.endsWith("家属")&&/电工|技工|吊机|检修|工程师|装卸|工头|工人|仓管|钳工|叉车|理货|维修|搬运/.test(key);
  const sea=!kid&&!key.endsWith("家属")&&/船长|水手|船员|渡船|司机|工友|学徒|通勤/.test(key);
  const hair=senior?'#aba895':['#473932','#303342','#8a4734','#242b36'][h%4];
  const shirt=['#cd5935','#287674','#49638b','#994344','#886648','#43705b'][h%6];
  const skin=['#ffc28b','#efaa73','#ffd7a6','#e59c6e'][(h>>>5)%4];
  const edge='#182d3b';
  let pieces='';
  const r=(x,y,w,ht,c)=>pieces+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+ht+'" fill="'+c+'"/>';
  r(4,2,8,11,edge);r(3,3,10,8,edge);r(2,6,12,4,edge);
  r(4,5,8,6,skin);r(5,11,6,1,skin);r(3,7,10,2,skin);
  r(5,10,1,1,'#e38860');r(10,10,1,1,'#e38860');
  r(5,7,1,2,edge);r(10,7,1,2,edge);r(7,10,2,1,'#9b5039');
  r(4,3,8,2,hair);r(4,5,1,2,hair);r(11,5,1,2,hair);
  if(gear||sea){
   const cap=sea?'#35799d':h%3===0?'#df6630':'#edaa2a';
   r(5,0,6,1,edge);r(3,1,10,5,edge);r(4,2,8,2,cap);r(5,1,6,1,cap);
   r(2,4,12,2,edge);r(3,4,10,1,cap);r(7,1,1,3,'#fee59e');
  }else if(kid||h%2===0){
   r(5,1,6,1,edge);r(5,2,6,2,hair);r(3,5,2,2,hair);r(9,4,3,2,hair);r(3,9,1,3,hair);r(12,9,1,3,hair);
   if(kid){r(11,2,3,2,edge);r(11,2,2,1,'#ea663c')}
  }else{
   r(4,1,6,2,edge);r(5,2,5,1,hair);r(4,4,3,2,hair);r(6,3,2,2,hair)
  }
  if(/老师|经理|职员|会计|信贷|工程师|校长|顾问/.test(key)){
   r(4,7,3,2,'#345065');r(9,7,3,2,'#345065');r(7,7,2,1,'#345065');r(4,7,1,1,'#eee8d1');r(9,7,1,1,'#eee8d1');
  }
  r(3,13,10,3,edge);r(1,14,14,2,edge);r(2,15,12,1,shirt);r(4,13,8,3,shirt);r(6,13,4,1,'#fff2d6');r(7,14,2,1,'#fff2d6');
  const svg='<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+pieces+'</svg>';
  faces.set(key,svg);return svg
 }


 // A bubble is attached to one district point. Keep the two map controls,
 // the byline and the other currently visible bubble clear.
 function place(w,h,point,W,H,top,bottom,obstacles,other){
  const px=point[2]*w/800,py=point[3]*h/448,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const options=[];
  const fits=(rect,box,pad=6)=>rect.l+W+pad<box.l||box.r+pad<rect.l||rect.t+H+pad<box.t||box.b+pad<rect.t;
  for(const below of [false,true]){
   for(const side of [.5,.2,.8]){
    const rect={l:clamp(px-side*W,6,w-W-6),t:clamp(below?py+17:py-17-H,top,h-bottom-H)};
    const dist=Math.abs((below?rect.t:rect.t+H)-py);
    const wrong=below?rect.t<py:rect.t+H>py;
    const cost=dist+Math.abs(side-.5)*8+Number(below)*3+Number(wrong)*130;
    const hit=obstacles.some(box=>!fits(rect,box,5));
    const overlap=other&&!fits(rect,other,18);
    options.push({...rect,below,score:cost+Number(hit)*900+Number(!!overlap)*310,overlap,hit});
    if(hit){
     const t=Math.max(...obstacles.map(o=>o.b))+6;
     if(t+H<=h-bottom){
      const backup={l:rect.l,t};
      const cover=other&&!fits(backup,other,18);
      options.push({...backup,below:py<t+H/2,score:Math.min(Math.abs(t-py),Math.abs(t+H-py))+15+Number(!!cover)*310,overlap:cover});
     }
    }
   }
  }
  const b=options.sort((a,b)=>a.score-b.score)[0];
  const tail=clamp(px-b.l,14,W-14);
  return {...b,l:Math.round(b.l),t:Math.round(b.t),r:b.l+W,b:b.t+H,tail:Math.round(tail),
    offset:Math.round(clamp(px-(tail+b.l),-10,10)),hit:b.hit||b.t+H>h-bottom+1}
 }
 let quiet=false;
 try{quiet=localStorage.getItem('beixi-voices-hidden')==='1'}catch{}
 const icon='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 3h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H9l-5 3v-3a3 3 0 0 1-2-3V6a3 3 0 0 1 3-3Z"/><path d="M6 8.5h.2M10 8.5h.2M14 8.5h.2" stroke-width="2.1"/><path class="hush14" d="m2 2 16 16" stroke-width="2"/></svg>';
 function prepare(q,b,p,zones){
  const quotes=choose(q,b,p);
  return quotes.length?{quotes,zones,title:q.title}:null
 }
 function show(root,story,reduce,isLarge=false){
  if(!story)return null;
  const {quotes,zones}=story;
  const frame=root.querySelector(isLarge?'.viewport91':'.mini91');
  const layer=document.createElement('span');
  layer.className='thoughts14';layer.setAttribute('aria-hidden','true');
  layer.innerHTML=quotes.map((v,i)=>'<span class="thought14" data-voice="'+i+'"><span class="paper14">'+avatar(v)+'<span class="sentence14"><b>'+v.who+'</b><span>'+v.line+'</span></span></span><i></i></span>').join('');
  frame.append(layer);
  const items=Array.from(layer.children),states=items.map(()=>({on:false,box:null}));
  let toggle,active=true,base=0,elapsed=0,small=true,layout=null,disposed=false,first=true;
  const clear=i=>{
   items[i].classList.remove('speaking14');states[i].on=false;states[i].box=null
  };
  function reveal(i){
   if(!layout)return;
   const {w,h,top,bottom,blocks,sizes}=layout;
   const prev=states.findIndex((s,j)=>s.on&&j!==i);
   const other=prev<0?null:states[prev].box;
   const [W,H]=sizes[i];
   const coords=place(w,h,zones[quotes[i].zone],W,H,top,bottom,blocks,other);
   if(coords.hit||W>w-10)return;
   if(other&&(coords.overlap||small))clear(prev);
   const node=items[i];
   node.classList.toggle('under14',coords.below);
   node.style.left=coords.l+'px';node.style.top=coords.t+'px';
   node.style.setProperty('--tail14',coords.tail+'px');
   node.style.setProperty('--offset14',coords.offset+'px');
   node.classList.add('speaking14');
   states[i]={on:true,box:coords}
  }
  function tick(delta=0){
   if(disposed||!active||quiet||!layout||frame.hidden)return;
   if(reduce.matches){
    if(first){items.forEach((_,i)=>clear(i));reveal(base);first=false}
    return
   }
   first=false;
   elapsed+=Math.max(0,Math.min(.2,delta));
   const interval=small?4.25:3.25,read=small?3.9:5.7;
   const duration=interval*(quotes.length-1)+read+2.25;
   elapsed%=duration;
   for(let j=0;j<quotes.length;j++){
    const i=(j+base)%quotes.length,age=elapsed-j*interval;
    if((age<0||age>=read)&&states[i].on)clear(i);
    if(age>=0&&age<read&&!states[i].on){
     // If the previous voice was moved out of the way, do not resurrect it.
     if(age<interval)reveal(i)
    }
   }
  }
  function measure(){
   if(disposed||!active||quiet)return;
   const bounds=frame.getBoundingClientRect(),w=bounds.width,h=bounds.height;
   if(w<1||h<1)return;
   small=w<490;
   const blocks=isLarge?[]:Array.from(root.querySelectorAll('.light91,.voicesToggle14')).map(node=>{
    const r=node.getBoundingClientRect();return {l:r.left-bounds.left,t:r.top-bounds.top,r:r.right-bounds.left,b:r.bottom-bounds.top}
   });
   const bottom=isLarge?6:Math.max(24,frame.querySelector('.byline91').getBoundingClientRect().height-14);
   const sizes=items.map(el=>[el.offsetWidth,el.offsetHeight]);
   layout={w,h,top:6,bottom,blocks,sizes};
   first=true;items.forEach((_,i)=>clear(i));tick()
  }
  function refresh(){
   layer.hidden=!active||quiet;
   if(toggle){
    toggle.title=quiet?'显示街坊的心声':'隐藏街坊的心声';
    toggle.setAttribute('aria-label',toggle.title);
    toggle.setAttribute('aria-pressed',String(!quiet));
   }
   if(!layer.hidden){elapsed=0;measure()}
  }
  if(!isLarge){
   toggle=document.createElement('button');toggle.type='button';toggle.className='voicesToggle14';toggle.innerHTML=icon;
   root.append(toggle);
   toggle.onclick=()=>{
    quiet=!quiet;
    try{localStorage.setItem('beixi-voices-hidden',quiet?'1':'0')}catch{}
    refresh()
   };
  }
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(measure);
  observer?.observe(frame);
  if(!observer)window.addEventListener('resize',measure);
  reduce.addEventListener?.('change',measure);
  refresh();
  return {tick,focus(i){base=i;refresh()},enable(ok){if(active!==ok){active=ok;refresh()}},
   close(){disposed=true;observer?.disconnect();if(!observer)window.removeEventListener('resize',measure);reduce.removeEventListener?.('change',measure);toggle?.remove();layer.remove()}}
 }
 function list(root,story,select){
  const box=document.createElement('div');box.className='voicesList14';
  const heading=document.createElement('strong');heading.textContent='街坊的心声';box.append(heading);
  story.quotes.forEach((v,i)=>{
   const row=document.createElement('button');row.type='button';
   row.innerHTML=avatar(v)+'<span><b>'+story.zones[v.zone][1]+' · '+v.who+'</b><span>'+v.line+'</span></span>';
   row.onclick=()=>select(v.zone,i);box.append(row)
  });
  root.querySelector('.scope91').append(box);return box
 }
 return {prepare,show,list,choose,place}
})();
