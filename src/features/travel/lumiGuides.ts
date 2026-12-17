// Individual padded cutouts from the user-supplied sheets; no generated or redrawn artwork.
const pose=(sheet:'a'|'b',column:number,row:number,label:string)=>({src:`/images/lumi-guides/pose-${sheet}-${row*3+column}.png`,label});
export const LUMI_GUIDE_ACTIONS={
 tour:pose('a',0,0,'đeo kính râm và cầm gậy hướng dẫn'),
 map:pose('a',1,0,'cầm bản đồ và gậy hướng dẫn'),
 safari:pose('a',2,0,'đội mũ du lịch, đeo ba lô và cầm gậy'),
 localGuide:pose('a',0,1,'đội nón lá, quàng khăn xanh và cầm gậy'),
 idea:pose('a',1,1,'khoác áo choàng với bóng đèn ý tưởng'),
 announce:pose('a',2,1,'đeo kính và cầm loa thông báo'),
 pin:pose('b',0,0,'chỉ ghim vị trí trên bản đồ'),
 laptop:pose('b',1,0,'đeo kính và làm việc trên laptop'),
 route:pose('b',2,0,'đội nón lá và chỉ đường trên bảng bản đồ'),
 hiking:pose('b',0,1,'đeo ba lô và bước đi cùng gậy hướng dẫn'),
 celebrate:pose('b',1,1,'ăn mừng trên đỉnh núi bên cờ xanh'),
 reading:pose('b',2,1,'đọc sách bên quả địa cầu'),
 // Semantic aliases keep existing guide definitions readable, using only the supplied poses.
 clock:pose('b',1,0,'xem kế hoạch trên laptop'),
 wave:pose('a',0,0,'chào bạn cùng gậy hướng dẫn'),
 budget:pose('b',1,0,'kiểm tra chi phí trên laptop'),
 hotel:pose('a',2,0,'chuẩn bị chỗ nghỉ cho hành trình'),
 heart:pose('a',1,1,'gợi ý ý tưởng cho chuyến đi'),
 checklist:pose('b',2,1,'đọc thông tin chuẩn bị chuyến đi'),
 search:pose('b',0,0,'tìm điểm đến trên bản đồ'),
 suitcase:pose('b',0,1,'đeo ba lô sẵn sàng khởi hành'),
 ticket:pose('b',2,1,'xem thông tin hành trình'),
 camera:pose('a',0,0,'đồng hành lưu lại kỷ niệm'),
 album:pose('b',2,1,'xem lại những kỷ niệm'),
 chat:pose('a',2,1,'cầm loa trao đổi cùng nhóm'),
} as const;
export type LumiGuideAction=keyof typeof LUMI_GUIDE_ACTIONS;
export type LumiGuideStep={
 title:string;
 text:string;
 action?:LumiGuideAction;
 /** CSS selector inside `.travel-device` to spotlight during this step. */
 target?:string;
 pad?:number;
};
export type LumiGuide={id:string;name:string;action:LumiGuideAction;steps:LumiGuideStep[]};

type StepDef=[string,string,string?,number?];
const stepActions:Record<string,LumiGuideAction[]>={
 'wizard-destination':['pin','map'], 'wizard-places':['map','route'],
 'wizard-dates':['laptop','route'], 'wizard-companions':['announce','laptop'],
 'wizard-budget':['laptop','reading'], 'wizard-stay':['safari','reading'],
 'wizard-preferences':['idea','laptop'], 'wizard-summary':['laptop','route'],
 'wizard-subscription':['reading','idea'], 'wizard-refine':['idea','laptop'],
 home:['localGuide','map','tour','announce'],explore:['search','pin','reading'],stays:['safari','reading'],
 trips:['hiking','tour'],overview:['localGuide','route','laptop'],itinerary:['route','idea','laptop'],
 map:['pin','route'],expenses:['laptop','announce'],preparation:['hiking','reading'],
 camera:['tour','celebrate'],memories:['reading','celebrate'],group:['announce','hiking'],
 wallet:['reading','laptop'],community:['announce','tour'],profile:['tour','idea'],
 proposal:['laptop','idea'],manual:['route','reading'],subscription:['reading','celebrate'],today:['hiking','route'], 'memory-map':['pin','reading'],
};
const guide=(id:string,name:string,action:LumiGuideAction,steps:StepDef[]):LumiGuide=>({
 id,
 name,
 action,
 steps:steps.map(([title,text,target,pad],index)=>({
  title,
  text,
  target,
  pad,
  action:stepActions[id]?.[index]||action,
 })),
});

export function lumiGuideFor(path:string):LumiGuide|null {
 const wizard=path.split('/wizard/')[1];
 const wizardSteps:Record<string,StepDef[]>={
  destination:[
   ['Chọn điểm đến','Tìm hoặc chạm vào thành phố bạn muốn đến để bắt đầu tạo hành trình.','.quick-destinations',6],
   ['Chọn ngày đi và ngày về','Chạm ngày khởi hành rồi ngày kết thúc trên lịch, sau đó nhấn Tiếp tục.','.quick-calendar',6],
  ],
  places:[
   ['Lọc theo sở thích','Chạm danh mục hoặc nút tìm kiếm để xem nhanh các điểm tham quan, ăn uống.','.place-category-tabs',6],
   ['Chọn nơi bạn muốn ghé','Chạm để chọn hoặc bỏ chọn địa điểm; bước sau sẽ xếp vào từng ngày.','.place-choice-list',6],
  ],
  companions:[
   ['Đi một mình hay cùng nhóm?','Chọn đi một mình hoặc cùng nhóm và điều chỉnh tổng số người tham gia.','.quick-party',6],
   ['Dự tính ngân sách','Chọn nhanh mức chi hoặc nhập số tiền dự kiến mỗi người để gợi ý chỗ ở phù hợp.','.quick-budget-choices',6],
  ],
  stay:[
   ['So sánh theo ngân sách','Xem mức ngân sách mỗi phòng/đêm được tính sẵn theo số người và số đêm của bạn.','.hotel-budget-summary',6],
   ['Chọn chỗ nghỉ hoặc để sau','Chạm Chọn để lấy chỗ nghỉ làm điểm xuất phát mỗi ngày, hoặc Để sau để xem lịch trước.','.wizard-stay-card, .travel-empty, .wizard-footer',6],
  ],
  summary:[
   ['Chọn cách lên lịch','Để AI tự xếp các điểm đã chọn, hoặc chọn Tự xếp lịch để chủ động giờ giấc.','.planning-method-options',6],
   ['Kiểm tra lại thông tin','Mở chi tiết bên dưới để sửa ngày, người đi, ngân sách hoặc địa điểm trước khi tạo lịch.','.method-trip-details',6],
  ],
  subscription:[
   ['Chọn gói cho chuyến đi','So sánh số lượt tạo lịch AI và tính năng từng gói. Bản trải nghiệm không thu tiền.','fieldset',6],
   ['Tiếp tục tạo lịch','Nhấn nút bên dưới để áp dụng gói đã chọn và bắt đầu tạo lịch trình.','footer button',6],
  ],
 };
 if(wizard==='ai-proposal')return guide('proposal','Lịch đề xuất','laptop',[
  ['Tinh chỉnh nếu muốn','Mở Tinh chỉnh chuyến đi để đổi sở thích hoặc chọn lại khách sạn mà không mất lịch.','.proposal-refine',6],
  ['Xem lịch từng ngày','Cuộn xem các hoạt động và khung giờ Lumi gợi ý cho từng ngày.','.proposal-day',6],
  ['Lưu hoặc chỉnh sửa','Dùng lịch trình này để lưu ngay, hoặc Lưu và chỉnh lịch trình để tự sửa từng mục.','.wizard-footer',6],
 ]);
 if(path==='/trip/manual/new')return guide('manual','Tự xếp lịch','route',[
  ['Kho điểm chưa xếp lịch','Chạm một địa điểm ở đây để chọn ngày và giờ đưa vào lịch trình.','.manual-pool',6],
  ['Thêm vào từng ngày','Xem các ngày bên dưới, bấm + Thêm địa điểm hoặc xóa bớt bất cứ lúc nào.','.manual-day',6],
  ['Lưu chuyến đi','Sau khi xếp các điểm đã chọn, nhấn nút bên dưới để lưu và mở tổng quan chuyến đi.','.wizard-footer .travel-pill',6],
 ]);
 if(wizard==='refine')return guide('wizard-refine','Tinh chỉnh chuyến đi','heart',[
  ['Chọn sở thích nổi bật','Chọn tối đa 3 sở thích để lịch đề xuất ưu tiên các điểm phù hợp với bạn hơn.','.quick-interests',6],
  ['Chỗ ở không bắt buộc','Chọn khách sạn để tối ưu thứ tự di chuyển, hoặc giữ Để sau rồi quay lại xem lịch.','.quick-stay, .quick-no-stay',6],
 ]);
 const wizardActions:Record<string,LumiGuideAction>={destination:'tour',places:'map',companions:'wave',stay:'hotel',summary:'checklist',subscription:'laptop'};
 if(wizardSteps[wizard])return guide(`wizard-${wizard}`,'Lên kế hoạch',wizardActions[wizard],wizardSteps[wizard]);

 if(path==='/home')return guide('home','Trang chủ','tour',[
  ['Bắt đầu chuyến đi mới','Chạm Chọn điểm đến để chọn thành phố, ngày đi và để Lumi lên lịch trình cho bạn.','.home-cinematic button',6],
  ['Tìm chỗ ở & Bản đồ ảnh','Mở nhanh bộ sưu tập khách sạn theo ngân sách hoặc xem lại ảnh kỷ niệm trên bản đồ.','.home-quick-links',6],
  ['Tiếp tục kế hoạch đang có','Chạm vào thẻ chuyến đi để vào thẳng lịch hôm nay, lịch từng ngày và công cụ nhóm.','.home-active-trip',6],
  ['Trợ lý & Hướng dẫn Lumi','Mở Hỏi Lumi để hỏi lịch, chi tiêu, đường đi; hoặc bấm nút ? trên đầu trang để xem lại hướng dẫn.','.aly-launcher',8],
 ]);
 if(path==='/explore')return guide('explore','Khám phá','search',[
  ['Tìm kiếm & Lọc nhanh','Nhập tên điểm đến, món ăn hoặc mở bộ lọc nâng cao để tìm nơi đúng gu.','header .rounded-full.px-4, header input[type="text"]',6],
  ['Lọc theo danh mục','Chạm các thẻ danh mục để xem riêng quán cà phê, biển, ăn uống hay khách sạn.','header .overflow-x-auto',4],
  ['Mở Bản đồ & Wishlist','Chuyển nhanh sang bản đồ tương tác hoặc mở danh sách địa điểm bạn đã lưu.','button[aria-label="Xem bản đồ"]',6],
 ]);
 if(path==='/search'||path.startsWith('/destination/')||path.startsWith('/place/'))return guide('explore','Khám phá','search',[
  ['Xem thông tin chi tiết','Kiểm tra giờ mở cửa, mức giá tham khảo, đánh giá mẫu và vị trí địa điểm tại đây.','main',0],
  ['Lưu hoặc thêm vào lịch','Dùng các nút thao tác để lưu điểm yêu thích hoặc đưa thẳng vào chuyến đi của bạn.','footer, header',4],
 ]);
 if(path==='/explore/stays'||path.startsWith('/stay/'))return guide('stays','Chỗ ở','hotel',[
  ['Tìm & lọc theo ngân sách','Tìm theo tên/khu vực hoặc lọc loại chỗ ở. Giá hiển thị mang tính tham khảo.','.stay-search, .stay-detail-body',6],
  ['Chọn chỗ nghỉ cho chuyến đi','Mở thẻ để xem tiện ích, vị trí và dùng làm điểm xuất phát tối ưu lộ trình mỗi ngày.','.stay-card, .stay-booking-bar',6],
 ]);
 if(path==='/trips')return guide('trips','Chuyến đi','ticket',[
  ['Tạo mới hoặc nhập mã nhóm','Bắt đầu lên lịch bằng AI, tự xếp từ trang trống hoặc nhập mã mời tham gia chuyến nhóm.','.trips-quick-actions',6],
  ['Lọc & quản lý chuyến đi','Lọc theo Sắp đi, Đang đi, Đã kết thúc và chạm vào thẻ để mở không gian chuyến đi.','.trips-filters',6],
 ]);
 if(path==='/trip/overview')return guide('overview','Tổng quan','checklist',[
  ['Thanh công cụ chuyến đi','Chuyển nhanh giữa Tổng quan, Hôm nay/Lịch trình, Bản đồ, Chuẩn bị, Nhóm và Kỷ niệm.','.trip-workspace-nav',4],
  ['Lối tắt Hôm nay, Chi tiêu, Camera','Mở ngay việc cần dùng nhất khi đang đi: xem điểm tiếp theo, ghi chi tiêu hoặc chụp check-in.','.overview-tools',6],
  ['Theo dõi lịch từng ngày','Chạm vào từng ngày để xem giờ ghé, đánh dấu hoàn thành hoặc điều chỉnh lịch trình.','.overview-day-card',6],
 ]);
 if(/\/trip\/(day|edit)\//.test(path))return guide('itinerary','Lịch trình','map',[
  ['Chọn ngày cần xem','Chuyển nhanh giữa các ngày trong chuyến đi ở cột bên trái.','.daily-rail, .adaptive-day-tabs',6],
  ['AI thích nghi theo tình huống','Gặp trời mưa, trễ giờ hoặc muốn nghỉ ngơi? Chọn tình huống để xem trước gợi ý đổi lịch ngay tại đây.','.adaptive-inline',6],
  ['Xem lộ trình trên bản đồ','Mở bản đồ lộ trình theo đúng thứ tự các điểm trong ngày và chỉ đường qua Google Maps.','.daily-add',6],
 ]);
 if(path==='/trip/today')return guide('today','Hôm nay','hiking',[
  ['Điểm tiếp theo của bạn','Xem giờ dự kiến, địa chỉ, mở chỉ đường Google Maps hoặc đánh dấu Đến rồi / Bỏ qua.','.core-next-card, .core-empty',6],
  ['Mở lịch cả ngày & AI thích nghi','Chạm để xem toàn bộ hoạt động hôm nay hoặc điều chỉnh lịch nếu thay đổi kế hoạch.','.core-action-row',6],
 ]);
 if(path==='/trip/recap/map')return guide('memory-map','Bản đồ ảnh','pin',[
  ['Chuyển phạm vi hiển thị','Xem ảnh của tất cả chuyến đi hoặc chỉ riêng chuyến hiện tại.','.memory-scope',6],
  ['Dải ảnh kỷ niệm','Chạm cụm ghim trên bản đồ để phóng gần hoặc chọn ảnh ở dải bên dưới để xem lớn.','.memory-bottom',6],
 ]);
 if(path==='/map'||path==='/trip/route'||path==='/trip/group/location')return guide('map','Bản đồ','map',[
  ['Chọn lớp & ngày hiển thị','Chuyển giữa Địa điểm, Chỗ ở, Thành viên mẫu hoặc chọn từng ngày trong lịch.','.map-layer-chips, .adaptive-day-tabs',6],
  ['Xem chi tiết & Chỉ đường','Chạm vào ghim trên bản đồ hoặc mở Google Maps để xem tuyến đường thực tế.','.route-map-card, .map-bottom-sheet',6],
 ]);
 if(path.includes('expense'))return guide('expenses','Chi tiêu','budget',[
  ['Chuyển Cá nhân & Nhóm','Theo dõi riêng khoản chi cá nhân hoặc sổ chi chung và tự động chia đều cho nhóm.','.polish-segments',6],
  ['Ngân sách & Thêm khoản chi','Đặt hạn mức ngân sách tại đây và nhấn + Thêm khoản chi ở cuối màn hình để ghi nhận nhanh.','.spend-summary',6],
 ]);
 if(path.includes('packing')||path==='/trip/preparation')return guide('preparation','Chuẩn bị','suitcase',[
  ['Thời tiết & Hành lý thông minh','Xem dự báo minh họa và mở danh sách hành lý để tích chọn đồ dùng theo từng nhóm.','.preparation-packing, main > div:first-child',6],
  ['Checklist trước khởi hành','Đánh dấu từng thủ tục đã hoàn tất để không bỏ sót giấy tờ quan trọng.','.preparation-checklist, .space-y-2',6],
 ]);
 if(path==='/trip/camera'||path==='/trip/photobooth')return guide('camera','Camera & Photobooth','camera',[
  ['Chụp ảnh hoặc ghép Photobooth','Chuyển giữa chụp ảnh đơn và khung Photobooth 3 ô cực xinh để lưu vào album.','.camera-mode-tabs',6],
  ['Chọn ảnh hoặc mở camera','Tải ảnh từ thiết bị hoặc bật camera chụp trực tiếp rồi lưu/tải về ngay.','.booth-actions',6],
 ]);
 if(path.includes('journal')||path.includes('/memories')||path.includes('/recap'))return guide('memories','Kỷ niệm','album',[
  ['Bản đồ kỷ niệm','Mở bản đồ ảnh để xem lại từng bức ảnh gắn theo nơi bạn đã đi qua.','.journal-memory-card, .memories-map-link',6],
  ['Chụp, tạo video & thêm ảnh','Chụp check-in mới, dựng video recap kỷ niệm hoặc tải ảnh từ máy vào album.','.journal-actions, .memories-tabs',6],
 ]);
 if(path.includes('/group'))return guide('group','Không gian nhóm','chat',[
  ['Sổ chi tiêu chung','Xem tổng chi của cả nhóm và mở bảng chia tiền, quyết toán công bằng.','.core-expense-link',6],
  ['Bình chọn & Lịch chung','Cả nhóm cùng biểu quyết quán ăn, xem lịch chung, nhắn tin hoặc xem vị trí minh họa.','.core-action-row',6],
 ]);
 if(path.startsWith('/wallet'))return guide('wallet','Ví giấy tờ','ticket',[
  ['Tìm & lọc giấy tờ','Tìm nhanh theo tên vé, mã đặt chỗ hoặc lọc theo Vé, Khách sạn, CCCD, Bảo hiểm.','main input[type="text"], header',6],
  ['Lưu giữ tài liệu chuyến đi','Mở từng thẻ để xem chi tiết hoặc thêm giấy tờ mới vào ví của bạn.','footer, main',6],
 ]);
 if(path.startsWith('/community')||path==='/saved'||path==='/wishlist')return guide('community','Chia sẻ & lưu lại','heart',[
  ['Lọc bảng tin cộng đồng','Chuyển nhanh giữa Khám phá, Đang theo dõi và Gần đây để xem bài viết phù hợp.','nav[aria-label="Bộ lọc cộng đồng"], header',6],
  ['Lưu & chia sẻ trải nghiệm','Thích, lưu bài viết hoặc địa điểm hay để dùng cho chuyến đi sắp tới của bạn.','article, main',6],
 ]);
 if(path==='/profile')return guide('profile','Tài khoản','wave',[
  ['DNA Du lịch cá nhân','Xem và chỉnh sửa sở thích, phong cách để Lumi gợi ý lịch trình hợp gu hơn.','.profile-dna-card',6],
  ['Quản lý gói chuyến đi','Kiểm tra gói hiện tại và số lượt lập kế hoạch AI còn lại của chuyến đi đang mở.','.profile-plan-card',6],
 ]);
 if(path==='/subscription')return guide('subscription','Gói chuyến đi','celebrate',[
  ['Quyền lợi gói hiện tại','Kiểm tra gói đang áp dụng và số lượt AI còn lại của chuyến đi này.','.adaptive-notice',6],
  ['Chọn hoặc nâng cấp gói','Mở bảng gói để so sánh Miễn phí, Solo và Group. Bản demo không thu tiền.','.travel-pill',6],
 ]);
 return null;
}
