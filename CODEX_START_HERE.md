# Start here in Codex

Repository: https://github.com/giahung30042009-pixel/WEB-DGH

1. Open this repository in Codex.
2. Ask Codex to read `AGENTS.md`, `README.md`, and `docs/PROJECT_HANDOFF.md`.
3. Ask it to inspect the actual branch, files, and git status before editing.
4. First task: stabilize and test the current MVP. Do not start by adding every feature.
5. Keep all explanations and progress reports in Vietnamese.

Suggested first prompt:

> Bạn là Principal Full-Stack Engineer phụ trách dự án HEAD HONDA DGH. Hãy đọc AGENTS.md, README.md và docs/PROJECT_HANDOFF.md. Sau đó kiểm tra toàn bộ repository thực tế, git status, dependencies và lịch sử commit. Chạy ứng dụng và kiểm thử các luồng hiện có; không được giả định handoff là chính xác nếu mã nguồn khác. Hãy lập báo cáo gồm: cấu trúc thực tế, lỗi khởi động/runtime, lỗi API, lỗ hổng bảo mật, chức năng hoạt động/chưa hoạt động, các rủi ro dữ liệu. Ưu tiên hoàn thành Phase 0 trong PROJECT_HANDOFF.md. Không xóa hoặc ghi đè công việc chưa được kiểm tra. Không tuyên bố test pass nếu chưa chạy. Trước khi thay đổi database, tạo kế hoạch migration và backup. Báo cáo bằng tiếng Việt.
