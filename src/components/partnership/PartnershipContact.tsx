// BK-IC Digital Hub — Official Companion Project Contact Information
import React from 'react';
import { COMPANION_CONTACT_INFO } from '../../data/partnershipData';

interface PartnershipContactProps {
  onRequestClick: () => void;
}

export const PartnershipContact: React.FC<PartnershipContactProps> = ({ onRequestClick }) => {
  return (
    <section className="py-12 md:py-20 bg-gradient-to-b from-white/50 to-sky-50/50 border-t border-slate-100 relative" id="contact">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs sm:text-sm font-semibold text-[#0284C7]">
            <span>KÊNH LIÊN HỆ BAN CHUYÊN MÔN</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#0F172A] tracking-tight text-balance">
            Kết Nối Trực Tiếp Với Ban Chủ Nhiệm BK-IC
          </h2>

          <p className="text-sm sm:text-lg text-slate-600 leading-relaxed text-pretty">
            Các bạn sinh viên và nhóm dự án cần trao đổi riêng có thể liên hệ trực tiếp qua các kênh thông tin chính thức dưới đây.
          </p>
        </div>

        {/* Contact Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {/* Email */}
          <div className="flex flex-col p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#38BDF8] hover:shadow-md transition-all">
            <h3 className="text-base font-bold text-[#10182D]">Thư điện tử (Email)</h3>
            <p className="mt-1 text-sm text-slate-500">Tiếp nhận pitch deck &amp; tài liệu dự án</p>
            <a
              href={`mailto:${COMPANION_CONTACT_INFO.email}`}
              className="mt-3 text-sm sm:text-base font-bold text-[#0284C7] hover:underline break-all"
            >
              {COMPANION_CONTACT_INFO.email}
            </a>
          </div>

          {/* Address */}
          <div className="flex flex-col p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#38BDF8] hover:shadow-md transition-all">
            <h3 className="text-base font-bold text-[#10182D]">Không gian Sinh hoạt</h3>
            <p className="mt-1 text-sm text-slate-500">Khuôn viên Bách khoa Đà Nẵng</p>
            <p className="mt-3 text-sm sm:text-base text-slate-700 leading-snug">
              {COMPANION_CONTACT_INFO.address}
            </p>
          </div>

          {/* Fanpage */}
          <div className="flex flex-col p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#38BDF8] hover:shadow-md transition-all">
            <h3 className="text-base font-bold text-[#10182D]">Kênh Fanpage</h3>
            <p className="mt-1 text-sm text-slate-500">Nhắn tin trực tiếp cho Admin</p>
            <a
              href={COMPANION_CONTACT_INFO.fanpageUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 text-sm sm:text-base font-bold text-[#0284C7] hover:underline"
            >
              facebook.com/dut.bkic
            </a>
          </div>

          {/* Website */}
          <div className="flex flex-col p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-[#38BDF8] hover:shadow-md transition-all">
            <h3 className="text-base font-bold text-[#10182D]">Cổng Thông tin Số</h3>
            <p className="mt-1 text-sm text-slate-500">Hệ sinh thái số hóa BK-IC Hub</p>
            <a
              href={COMPANION_CONTACT_INFO.website}
              target="_blank"
              rel="noreferrer"
              className="mt-3 text-sm sm:text-base font-bold text-[#0284C7] hover:underline"
            >
              bkic.dut.udn.vn
            </a>
          </div>
        </div>

        {/* Bottom CTA Banner */}
        <div className="p-6 sm:p-10 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0284C7] to-[#38BDF8] text-white flex flex-col sm:flex-row items-center justify-between gap-5 sm:gap-6 shadow-xl shadow-sky-500/20">
          <div className="space-y-1.5 text-center sm:text-left">
            <h3 className="text-xl sm:text-3xl font-extrabold tracking-tight text-balance">
              Bạn có ý tưởng công nghệ và muốn biến thành hiện thực?
            </h3>
            <p className="text-sm sm:text-base text-sky-100 max-w-xl leading-relaxed text-pretty">
              Hãy gửi thông tin dự án về cho Ban Chuyên môn BK-IC để được hỗ trợ kiểm tra tính khả thi và đồng hành kỹ thuật.
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestClick}
            className="w-full sm:w-auto min-h-[46px] shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#075985] hover:bg-sky-50 text-sm sm:text-base font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
          >
            <span>Điền đơn đăng ký dự án</span>
          </button>
        </div>
      </div>
    </section>
  );
};
