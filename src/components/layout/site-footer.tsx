export function SiteFooter() {
  return (
    <footer className="mt-20 bg-footer text-caption text-footer-text">
      <div className="mx-auto max-w-[1200px] px-5 py-8">
        <p className="text-[15px] font-medium text-white">디자인공학과 게시판</p>
        <p className="mt-2">로컬 테스트용 서비스입니다. 데이터는 이 컴퓨터의 local.db 파일에만 저장됩니다.</p>
      </div>
      <div className="bg-footer-deep">
        <p className="mx-auto max-w-[1200px] px-5 py-3">Copyright © GTEC Design Engineering. All rights reserved.</p>
      </div>
    </footer>
  );
}
