// BK-IC About Page — Member Album / Archive Section (GEN 1)
// Synchronized directly with Official Personnel / Member Management Records
// Modeled after the DUT AI Club Archive interface with vertical portrait cards and Lightbox inspection
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Users, 
  Layers, 
  GraduationCap, 
  Search,
  ZoomIn,
  Sparkles,
  BookOpen,
  X
} from 'lucide-react';
import { ImageLightboxModal } from '../common/ImageLightboxModal';
import { SectionHeading } from '../editorial/SectionHeading';

export const DEFAULT_MEMBER_AVATAR = '/imageAVT/defaults.jpg';
export const AVATAR_VERSION = 'v=20261120c';

// Registered individual photos in public/imageAVT named by MSSV
export const KNOWN_AVATARS: Record<string, string> = {
  // BCN
  '105220278': '/imageAVT/105220278.jpg', // Phạm Lê Tú (Chủ nhiệm CLB)
  '123220065': '/imageAVT/123220065.jpg', // Nguyễn Thiện Quốc (Phó Chủ nhiệm CLB)
  '118230004': '/imageAVT/118230004.jpg', // Nguyễn Quỳnh Châu (Phó Chủ nhiệm CLB)
  // BDH
  '105230195': '/imageAVT/105230195.jpg', // Lê Anh Khoa
  '106240046': '/imageAVT/106240046.jpg', // Nguyễn Đoàn Anh Thư
  '123230067': '/imageAVT/106240046.jpg', // Nguyễn Đoàn Anh Thư fallback
  '121240105': '/imageAVT/121240105.jpg', // Nguyễn Thị Thục Trang
  '101250260': '/imageAVT/101250260.jpg', // Nguyễn Văn Tùng Dương
  '105240182': '/imageAVT/101250260.jpg', // Nguyễn Văn Tùng Dương fallback
  '118250119': '/imageAVT/118250119.jpg', // Nguyễn Thị Quế Trân
  '102240134': '/imageAVT/118250119.jpg', // Nguyễn Thị Quế Trân fallback
  // BTV
  '105250375': '/imageAVT/105250375.jpg', // Lê Hồng Ngân
  '121240093': '/imageAVT/105250375.jpg', // Lê Hồng Ngân fallback
  '102250342': '/imageAVT/102250342.jpg', // Nguyễn Hoàng Long
  '106220169': '/imageAVT/106220169.jpg', // Nguyễn Tuấn Dũng
  '118240268': '/imageAVT/118240268.jpg', // Nguyễn Trọng Sang
  '102240263': '/imageAVT/118240268.jpg', // Nguyễn Trọng Sang fallback
  '101230361': '/imageAVT/101230361.jpg', // Trần Hoài Thương
  '102240308': '/imageAVT/102240308.jpg', // Nguyễn Đăng Lê Hoàng
  '110250035': '/imageAVT/110250035.jpg', // Phạm Hưng Phát
  '101240005': '/imageAVT/101240005.jpg', // Nguyễn Thành Bảo
  '102250216': '/imageAVT/102250216.jpg', // Huỳnh Ngọc Thuỳ Dung
  '102230313': '/imageAVT/102230313.jpg', // Đoàn Hoàng Thiên Phú
  '101250111': '/imageAVT/101250111.jpg', // Trần Đại Nhật Hải
  '123250056': '/imageAVT/123250056.jpg', // Trần Nguyên Bình
  '102230094': '/imageAVT/102230094.jpg', // Huỳnh Phước Phú
  '107250108': '/imageAVT/107250108.jpg', // Huỳnh Gia Thiên
  '102250369': '/imageAVT/102250369.jpg', // Nguyễn Thái Minh Thông
  '123250015': '/imageAVT/123250015.jpg', // Nguyễn Thị Phương Hoà
  '118230121': '/imageAVT/118230121.jpg'  // Hồ Thị Mỹ Ly
};

export const getMemberAvatar = (studentId: string): string => {
  const path = KNOWN_AVATARS[studentId] || DEFAULT_MEMBER_AVATAR;
  return `${path}?${AVATAR_VERSION}`;
};

export interface MemberItem {
  id: string;
  fullName: string;
  position: string;
  faculty: string;
  studentId: string;
  classId?: string;
  memberId?: string;
  avatarUrl: string;
  departmentName: string;
}

export interface DepartmentGroup {
  id: 'bcn' | 'bdh' | 'btv';
  num: string;
  name: string;
  shortName: string;
  headline: string;
  description: string;
  members: MemberItem[];
}

// 30 Verified Authentic GEN 1 Members from Management System (Admin excluded)
export const ALBUM_DATA: DepartmentGroup[] = [
  {
    id: 'bcn',
    num: '01',
    name: 'Ban chủ nhiệm',
    shortName: 'BCN',
    headline: 'Những người đặt nền móng đầu tiên cho BK-IC',
    description: 'Chịu trách nhiệm pháp lý, định hướng chiến lược dài hạn và đại diện câu lạc bộ trước Đoàn Thanh niên – Hội Sinh viên Trường Đại học Bách khoa (DUT).',
    members: [
      {
        id: 'usr-1792983281484',
        fullName: 'Phạm Lê Tú',
        position: 'Chủ nhiệm CLB',
        faculty: 'Khoa Điện',
        studentId: '105220278',
        classId: '22TDH1',
        memberId: 'BKIC-BN-105220278',
        avatarUrl: getMemberAvatar('105220278'),
        departmentName: 'Ban chủ nhiệm'
      },
      {
        id: 'usr-1792983281486',
        fullName: 'Nguyễn Thiện Quốc',
        position: 'Phó Chủ nhiệm CLB',
        faculty: 'Khoa Điện',
        studentId: '123220065',
        classId: '22ES',
        memberId: 'BKIC-BN-123220065',
        avatarUrl: getMemberAvatar('123220065'),
        departmentName: 'Ban chủ nhiệm'
      },
      {
        id: 'usr-1792983281487',
        fullName: 'Nguyễn Quỳnh Châu',
        position: 'Phó Chủ nhiệm CLB',
        faculty: 'Khoa Quản lý Dự án và Công nghiệp',
        studentId: '118230004',
        classId: '23QLCN1',
        memberId: 'BKIC-BN-118230004',
        avatarUrl: getMemberAvatar('118230004'),
        departmentName: 'Ban chủ nhiệm'
      }
    ]
  },
  {
    id: 'bdh',
    num: '02',
    name: 'Ban điều hành',
    shortName: 'BĐH',
    headline: 'Lực lượng điều phối thường nhật & ươm tạo dự án',
    description: 'Tổ chức các buổi sinh hoạt định kỳ, xây dựng học liệu kỹ thuật, quản lý tiến độ dự án đổi mới sáng tạo và điều phối các chương trình hành động của BK-IC.',
    members: [
      {
        id: 'usr-1792983281488',
        fullName: 'Lê Anh Khoa',
        position: 'Thành viên Ban Điều hành',
        faculty: 'Khoa Điện',
        studentId: '105230195',
        classId: '23D4',
        memberId: 'BKIC-BDH-105230195',
        avatarUrl: getMemberAvatar('105230195'),
        departmentName: 'Ban điều hành'
      },
      {
        id: 'usr-1792983281489',
        fullName: 'Nguyễn Đoàn Anh Thư',
        position: 'Thành viên Ban Điều hành',
        faculty: 'Khoa Điện tử - Viễn thông',
        studentId: '106240046',
        classId: '24DT1',
        memberId: 'BKIC-BDH-106240046',
        avatarUrl: getMemberAvatar('106240046'),
        departmentName: 'Ban điều hành'
      },
      {
        id: 'usr-1792983281490',
        fullName: 'Nguyễn Thị Thục Trang',
        position: 'Thành viên Ban Điều hành',
        faculty: 'Khoa Kiến trúc',
        studentId: '121240105',
        classId: '24KT2',
        memberId: 'BKIC-BDH-121240105',
        avatarUrl: getMemberAvatar('121240105'),
        departmentName: 'Ban điều hành'
      },
      {
        id: 'usr-1792983281491',
        fullName: 'Nguyễn Văn Tùng Dương',
        position: 'Thành viên Ban Điều hành',
        faculty: 'Khoa Cơ khí',
        studentId: '101250260',
        classId: '25CDT1',
        memberId: 'BKIC-BDH-101250260',
        avatarUrl: getMemberAvatar('101250260'),
        departmentName: 'Ban điều hành'
      },
      {
        id: 'usr-1792983281492',
        fullName: 'Nguyễn Thị Quế Trân',
        position: 'Thành viên Ban Điều hành',
        faculty: 'Khoa Quản lý Dự án',
        studentId: '118250119',
        classId: '25QLCN2',
        memberId: 'BKIC-BDH-118250119',
        avatarUrl: getMemberAvatar('118250119'),
        departmentName: 'Ban điều hành'
      }
    ]
  },
  {
    id: 'btv',
    num: '03',
    name: 'Ban thành viên',
    shortName: 'BTV',
    headline: 'Cộng đồng nòng cốt nghiên cứu, sáng tạo & phát triển giải pháp',
    description: 'Trực tiếp tham gia nghiên cứu kỹ thuật, triển khai ý tưởng khởi nghiệp, xây dựng sản phẩm mẫu và đồng hành trong các cuộc thi sáng tạo công nghệ.',
    members: [
      {
        id: 'usr-1792983281510',
        fullName: 'Lê Hồng Ngân',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện',
        studentId: '105250375',
        classId: '25TDH2',
        memberId: 'BKIC-BTV-105250375',
        avatarUrl: getMemberAvatar('105250375'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792903694464',
        fullName: 'Nguyễn Hoàng Long',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện tử và Trí tuệ nhân tạo',
        studentId: '102250342',
        classId: '25T_KHDL',
        memberId: 'BKIC-BTV-102250342',
        avatarUrl: getMemberAvatar('102250342'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281494',
        fullName: 'Nguyễn Tuấn Dũng',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện tử - Viễn thông',
        studentId: '106220169',
        classId: '22DT5',
        memberId: 'BKIC-BTV-106220169',
        avatarUrl: getMemberAvatar('106220169'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281495',
        fullName: 'Nguyễn Trọng Sang',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Quản lý Dự án',
        studentId: '118240268',
        classId: '24QLCN3',
        memberId: 'BKIC-BTV-118240268',
        avatarUrl: getMemberAvatar('118240268'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281496',
        fullName: 'Trần Hoài Thương',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Cơ khí',
        studentId: '101230361',
        classId: '23CDT2',
        memberId: 'BKIC-BTV-101230361',
        avatarUrl: getMemberAvatar('101230361'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281497',
        fullName: 'Lê Thanh Hằng',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Cơ khí',
        studentId: '101260318',
        classId: '26CDT3',
        memberId: 'BKIC-BTV-101260318',
        avatarUrl: getMemberAvatar('101260318'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281498',
        fullName: 'Nguyễn Quang Chiến',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Công nghệ Thông tin',
        studentId: '102250213',
        classId: '25T_Nhat1',
        memberId: 'BKIC-BTV-102250213',
        avatarUrl: getMemberAvatar('102250213'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281500',
        fullName: 'Huỳnh Phạm Hoàng My',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện',
        studentId: '105250318',
        classId: '25TDH1',
        memberId: 'BKIC-BTV-105250318',
        avatarUrl: getMemberAvatar('105250318'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281501',
        fullName: 'Nguyễn Đăng Lê Hoàng',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Công nghệ Thông tin',
        studentId: '102240308',
        classId: '24T_Nhat1',
        memberId: 'BKIC-BTV-102240308',
        avatarUrl: getMemberAvatar('102240308'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281502',
        fullName: 'Phạm Hưng Phát',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Xây dựng',
        studentId: '110250035',
        classId: '25X1A',
        memberId: 'BKIC-BTV-110250035',
        avatarUrl: getMemberAvatar('110250035'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281503',
        fullName: 'Trịnh Thị Hồng Hương',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Công nghệ Thông tin',
        studentId: '123260202',
        classId: '26PFIEV3',
        memberId: 'BKIC-BTV-123260202',
        avatarUrl: getMemberAvatar('123260202'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281504',
        fullName: 'Nguyễn Thành Bảo',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Cơ khí',
        studentId: '101240005',
        classId: '24C1A',
        memberId: 'BKIC-BTV-101240005',
        avatarUrl: getMemberAvatar('101240005'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281505',
        fullName: 'Huỳnh Ngọc Thuỳ Dung',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Công nghệ Thông tin',
        studentId: '102250216',
        classId: '25T_Nhat1',
        memberId: 'BKIC-BTV-102250216',
        avatarUrl: getMemberAvatar('102250216'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281506',
        fullName: 'Nguyễn Hương Giang',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Quản lý Dự án',
        studentId: '118260013',
        classId: '26KX1',
        memberId: 'BKIC-BTV-118260013',
        avatarUrl: getMemberAvatar('118260013'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281507',
        fullName: 'Đoàn Hoàng Thiên Phú',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Công nghệ Thông tin',
        studentId: '102230313',
        classId: '23T_DT3',
        memberId: 'BKIC-BTV-102230313',
        avatarUrl: getMemberAvatar('102230313'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281508',
        fullName: 'Trần Đại Nhật Hải',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Cơ khí',
        studentId: '101250111',
        classId: '25C1C',
        memberId: 'BKIC-BTV-101250111',
        avatarUrl: getMemberAvatar('101250111'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281509',
        fullName: 'Trần Nguyên Bình',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện tử - Viễn thông',
        studentId: '123250056',
        classId: '25ECE',
        memberId: 'BKIC-BTV-123250056',
        avatarUrl: getMemberAvatar('123250056'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281511',
        fullName: 'Huỳnh Phước Phú',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Công nghệ Thông tin',
        studentId: '102230094',
        classId: '23T_Nhat2',
        memberId: 'BKIC-BTV-102230094',
        avatarUrl: getMemberAvatar('102230094'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281512',
        fullName: 'Huỳnh Gia Thiên',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Hóa, Môi trường & KHSS',
        studentId: '107250108',
        classId: '25SHYD',
        memberId: 'BKIC-BTV-107250108',
        avatarUrl: getMemberAvatar('107250108'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281513',
        fullName: 'Nguyễn Thái Minh Thông',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện tử - Viễn thông',
        studentId: '102250369',
        classId: '25T_KHDL',
        memberId: 'BKIC-BTV-102250369',
        avatarUrl: getMemberAvatar('102250369'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281514',
        fullName: 'Nguyễn Thị Phương Hoà',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Điện',
        studentId: '123250015',
        classId: '25ES',
        memberId: 'BKIC-BTV-123250015',
        avatarUrl: getMemberAvatar('123250015'),
        departmentName: 'Ban thành viên'
      },
      {
        id: 'usr-1792983281515',
        fullName: 'Hồ Thị Mỹ Ly',
        position: 'Thành viên Ban Thành viên',
        faculty: 'Khoa Quản lý Dự án',
        studentId: '118230121',
        classId: '23QLCN3',
        memberId: 'BKIC-BTV-118230121',
        avatarUrl: getMemberAvatar('118230121'),
        departmentName: 'Ban thành viên'
      }
    ]
  }
];

const DEPT_BADGE_CONFIG: Record<string, { label: string; badge: string; bg: string }> = {
  'Ban chủ nhiệm': {
    label: 'BCN',
    badge: 'bg-amber-500 text-white shadow-sm shadow-amber-500/30',
    bg: 'border-amber-200/80 bg-amber-50/80 text-amber-800'
  },
  'Ban điều hành': {
    label: 'BĐH',
    badge: 'bg-[#0284C7] text-white shadow-sm shadow-sky-500/30',
    bg: 'border-sky-200/80 bg-sky-50/80 text-sky-800'
  },
  'Ban thành viên': {
    label: 'BTV',
    badge: 'bg-[#1749B5] text-white shadow-sm shadow-blue-500/30',
    bg: 'border-blue-200/80 bg-blue-50/80 text-[#1749B5]'
  }
};

const getDeptConfig = (deptName: string) => {
  const normalized = deptName.toLowerCase();
  if (normalized.includes('chủ nhiệm')) return DEPT_BADGE_CONFIG['Ban chủ nhiệm'];
  if (normalized.includes('điều hành')) return DEPT_BADGE_CONFIG['Ban điều hành'];
  return DEPT_BADGE_CONFIG['Ban thành viên'];
};

export const AboutMemberAlbumSection: React.FC = () => {
  const [selectedDeptId, setSelectedDeptId] = useState<'all' | 'bcn' | 'bdh' | 'btv'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [albumData, setAlbumData] = useState<DepartmentGroup[]>(ALBUM_DATA);

  // Dynamic Real-time Avatar Registry (scanned automatically from /api/album/avatars)
  const [avatarRegistry, setAvatarRegistry] = useState<Record<string, string>>(KNOWN_AVATARS);

  // Lightbox Modal State
  const [lightboxData, setLightboxData] = useState<{
    isOpen: boolean;
    src: string;
    alt: string;
    title?: string;
    subtitle?: string;
    meta?: string;
  }>({
    isOpen: false,
    src: '',
    alt: ''
  });

  // Automatically fetch newly uploaded member photos & synchronized member profiles from server
  useEffect(() => {
    let isMounted = true;

    const fetchLiveAlbumData = async () => {
      try {
        const [membersRes, avatarsRes] = await Promise.all([
          fetch('/api/public/album-members').then(r => r.ok ? r.json() : null).catch(() => null),
          fetch('/api/album/avatars').then(r => r.ok ? r.json() : null).catch(() => null)
        ]);

        if (!isMounted) return;

        if (avatarsRes?.success && avatarsRes?.avatars) {
          setAvatarRegistry((prev) => ({ ...prev, ...avatarsRes.avatars }));
        }

        if (membersRes?.success && Array.isArray(membersRes?.members) && membersRes.members.length > 0) {
          const apiMembers: any[] = membersRes.members;
          setAlbumData((prev) =>
            prev.map((dept) => {
              const unitKey = dept.id === 'bcn' ? 'BN' : dept.id === 'bdh' ? 'BDH' : 'BTV';
              const deptMembers = apiMembers.filter((m) => m.unit === unitKey);
              if (deptMembers.length === 0) return dept;
              return {
                ...dept,
                members: deptMembers.map((m) => ({
                  id: m.id,
                  fullName: m.fullName,
                  position: m.position,
                  faculty: m.faculty,
                  studentId: m.studentId,
                  classId: m.classId,
                  memberId: m.memberId,
                  avatarUrl: m.avatarUrl || getActiveAvatar(m.studentId),
                  departmentName: dept.name
                }))
              };
            })
          );
        }
      } catch {
        // Fallback gracefully to pre-mapped ALBUM_DATA
      }
    };

    fetchLiveAlbumData();

    return () => {
      isMounted = false;
    };
  }, []);

  const getActiveAvatar = useCallback((studentId: string): string => {
    const raw = (
      avatarRegistry[studentId] ||
      KNOWN_AVATARS[studentId] ||
      DEFAULT_MEMBER_AVATAR
    );
    return raw.includes('?') ? raw : `${raw}?${AVATAR_VERSION}`;
  }, [avatarRegistry]);

  const totalMembersCount = albumData.reduce((acc, d) => acc + d.members.length, 0);

  const allMembers = useMemo(() => {
    return albumData.flatMap((d) => d.members);
  }, [albumData]);

  const currentMembersPool = useMemo(() => {
    if (selectedDeptId === 'all') return allMembers;
    const dept = albumData.find((d) => d.id === selectedDeptId);
    return dept ? dept.members : allMembers;
  }, [selectedDeptId, albumData, allMembers]);

  const activeDept = albumData.find((d) => d.id === selectedDeptId);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredMembers = useMemo(() => {
    if (!normalizedQuery) return currentMembersPool;
    return currentMembersPool.filter((m) =>
      m.fullName.toLowerCase().includes(normalizedQuery) ||
      m.faculty.toLowerCase().includes(normalizedQuery) ||
      m.studentId.toLowerCase().includes(normalizedQuery) ||
      (m.memberId && m.memberId.toLowerCase().includes(normalizedQuery)) ||
      (m.classId && m.classId.toLowerCase().includes(normalizedQuery)) ||
      m.position.toLowerCase().includes(normalizedQuery) ||
      m.departmentName.toLowerCase().includes(normalizedQuery)
    );
  }, [currentMembersPool, normalizedQuery]);

  const openMemberLightbox = useCallback((member: MemberItem) => {
    const activePhoto = getActiveAvatar(member.studentId);
    setLightboxData({
      isOpen: true,
      src: activePhoto,
      alt: member.fullName,
      title: member.fullName,
      subtitle: `${member.departmentName} • ${member.position}`,
      meta: `MSSV: ${member.studentId}${member.classId ? ` • Lớp: ${member.classId}` : ''} • ${member.faculty}${member.memberId ? ` • Mã TV: ${member.memberId}` : ''} • BK-IC GEN 1`
    });
  }, [getActiveAvatar]);

  return (
    <section id="album" className="relative scroll-mt-24 py-10 sm:py-14">
      {/* ===================================================================== */}
      {/* 1. TOP HEADER & KEY INSTITUTIONAL STATS (DARK EDITORIAL BANNER)       */}
      {/* ===================================================================== */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#070D22] via-[#0A1638] to-[#07132B] border border-blue-900/30 p-6 sm:p-8 md:p-10 shadow-xl shadow-slate-950/10">
        {/* Subtle Ambient Radial Lighting */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12)_0%,transparent_70%)] pointer-events-none" />

        <div className="relative z-10">
          {/* Top Row: Roster Badge + Book Icon */}
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] sm:text-xs font-mono font-medium backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>HỒ SƠ NHÂN SỰ • GEN 1 OFFICIAL ROSTER</span>
            </div>

            <div className="h-9 w-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-slate-200">
              <BookOpen className="h-4.5 w-4.5 text-[#38BDF8]" />
            </div>
          </div>

          {/* Main Title */}
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight mt-5 sm:mt-6">
            Tập Thể Thành Viên BK-IC
          </h2>

          {/* Subtitle */}
          <p className="text-xs sm:text-sm md:text-base text-slate-300 font-normal leading-relaxed max-w-4xl mt-3">
            Ghi dấu hành trình cống hiến, tài năng và ngọn lửa đam mê sáng tạo của thế hệ thành viên sáng lập (GEN 1) – những mảnh ghép tạo nên bản sắc Bách Khoa Innovation Club.
          </p>

          {/* 4 Stat Badges Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-8">
            <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white font-mono block">
                {totalMembersCount}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-wider block mt-1.5">
                THÀNH VIÊN GEN 1
              </span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white font-mono block">
                03
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-wider block mt-1.5">
                BAN CHUYÊN TRÁCH
              </span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white font-mono block">
                100%
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-wider block mt-1.5">
                ĐỔI MỚI SÁNG TẠO
              </span>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xs">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black text-white font-mono block">
                2026
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-wider block mt-1.5">
                KHÓA SÁNG LẬP
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 2. FILTER AND NAVIGATION TOOLBAR                                      */}
      {/* ===================================================================== */}
      <div className="mt-8 sm:mt-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
        {/* Search Input Bar */}
        <div className="w-full md:max-w-sm">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên, MSSV, khoa, lớp, ban..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#1749B5]/20 focus:border-[#1749B5] transition shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                title="Xóa tìm kiếm"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Multi-mode Department Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* All Members Button */}
          <button
            type="button"
            onClick={() => setSelectedDeptId('all')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
              selectedDeptId === 'all'
                ? 'bg-[#075985] text-white shadow-xs'
                : 'bg-white text-[#334155] border border-slate-200/90 hover:border-[#0284C7] hover:text-[#075985]'
            }`}
          >
            <span>Tất cả</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                selectedDeptId === 'all'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#F0F8FF] text-[#075985]'
              }`}
            >
              {totalMembersCount}
            </span>
          </button>

          {/* Department Pills */}
          {albumData.map((dept) => {
            const isSelected = dept.id === selectedDeptId;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDeptId(dept.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#075985] text-white shadow-xs'
                    : 'bg-white text-[#334155] border border-slate-200/90 hover:border-[#0284C7] hover:text-[#075985]'
                }`}
              >
                <span
                  className={`h-4 w-4 rounded flex items-center justify-center font-mono text-[9px] font-bold ${
                    isSelected
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-[#F0F8FF] text-[#075985]'
                  }`}
                >
                  {dept.num}
                </span>

                <span>{dept.name}</span>

                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {dept.members.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. ACTIVE CONTEXT BANNER / SHOWCASE HEADER                            */}
      {/* ===================================================================== */}
      <div className="mt-6 mb-8">
        {selectedDeptId === 'all' ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/30 to-sky-50/40 border border-slate-200/80">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1749B5] uppercase tracking-wider font-mono">
                <Layers className="h-3.5 w-3.5 text-[#0284C7]" />
                <span>TOÀN THỂ THẾ HỆ SÁNG LẬP • GEN 1</span>
              </div>
              <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                30 Gương mặt Tiên phong BK-IC
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                Đội ngũ nhân sự hội tụ từ các khoa chuyên ngành khác nhau của Trường Đại học Bách khoa (DUT), cùng chung sứ mệnh phát triển hệ sinh thái Đổi mới Sáng tạo.
              </p>
            </div>
            <div className="shrink-0 self-start sm:self-center">
              <span className="text-xs font-mono font-bold text-[#1749B5] bg-white border border-blue-200/80 px-3 py-1.5 rounded-xl shadow-2xs">
                Hiển thị: {filteredMembers.length} / {totalMembersCount} thành viên
              </span>
            </div>
          </div>
        ) : (
          activeDept && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-50 via-blue-50/30 to-sky-50/40 border border-slate-200/80">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#1749B5] uppercase tracking-wider font-mono">
                  <Layers className="h-3.5 w-3.5 text-[#0284C7]" />
                  <span>{activeDept.num} • {activeDept.name}</span>
                </div>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                  {activeDept.headline}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
                  {activeDept.description}
                </p>
              </div>
              <div className="shrink-0 self-start sm:self-center">
                <span className="text-xs font-mono font-bold text-[#1749B5] bg-white border border-blue-200/80 px-3 py-1.5 rounded-xl shadow-2xs">
                  {activeDept.shortName} • {filteredMembers.length} thành viên
                </span>
              </div>
            </div>
          )
        )}
      </div>

      {/* ===================================================================== */}
      {/* 4. MEMBER GRID — MODERN PERSONA BADGE CARDS                          */}
      {/* ===================================================================== */}
      {filteredMembers.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredMembers.map((member) => {
            const deptConfig = getDeptConfig(member.departmentName);

            return (
              <div
                key={member.id}
                style={{ contentVisibility: 'auto', containIntrinsicSize: '280px 420px' }}
                className="group relative rounded-3xl border border-slate-200/90 bg-white hover:border-[#1749B5]/70 hover:shadow-xl hover:shadow-blue-900/10 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Top: Vertical Portrait Container */}
                <div
                  onClick={() => openMemberLightbox(member)}
                  className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 cursor-zoom-in group/img"
                  title="Bấm để xem ảnh chi tiết"
                >
                  <img
                    src={getActiveAvatar(member.studentId)}
                    alt={member.fullName}
                    width={300}
                    height={400}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top group-hover/img:scale-105 transition-transform duration-500 ease-out"
                    onError={(e) => {
                      const img = e.currentTarget;
                      img.onerror = null;
                      if (!img.src.includes('defaults.jpg') && !img.src.includes('default.jpg')) {
                        img.src = `${DEFAULT_MEMBER_AVATAR}?${AVATAR_VERSION}`;
                      }
                    }}
                  />

                  {/* Soft Bottom Vignette for Contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent opacity-80 group-hover/img:opacity-60 transition-opacity pointer-events-none" />

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10 pointer-events-none">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase shadow-sm backdrop-blur-md ${
                        deptConfig.badge
                      }`}
                    >
                      {deptConfig.label}
                    </span>

                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-black/45 text-white backdrop-blur-md border border-white/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>GEN 1</span>
                    </span>
                  </div>

                  {/* Hover Overlay with Action Pill */}
                  <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-slate-900/85 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/30 shadow-lg transform group-hover/img:scale-105 transition-transform">
                      <ZoomIn className="h-3.5 w-3.5 text-[#38BDF8]" />
                      <span>Phóng to ảnh</span>
                    </span>
                  </div>

                  {/* Bottom Photo Strip: Student ID & Class */}
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white/90 pointer-events-none">
                    <span className="bg-black/55 backdrop-blur-md px-2 py-0.5 rounded text-[10px] border border-white/10 font-medium">
                      MSSV: {member.studentId}
                    </span>
                    {member.classId && (
                      <span className="bg-white/25 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white border border-white/20 font-medium">
                        {member.classId}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom: Information Block */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h5
                      className="text-base font-bold text-slate-900 group-hover:text-[#1749B5] transition-colors leading-snug line-clamp-1"
                      title={member.fullName}
                    >
                      {member.fullName}
                    </h5>

                    <div className="mt-1.5">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${
                          deptConfig.bg
                        }`}
                      >
                        {member.position}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                    {/* Khoa */}
                    <div className="flex items-center gap-1.5 text-slate-600" title={`Khoa: ${member.faculty}`}>
                      <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="line-clamp-1 text-[11px] font-medium text-slate-700">
                        {member.faculty}
                      </span>
                    </div>

                    {/* Member ID */}
                    {member.memberId && (
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                        <span className="text-slate-400 font-sans">Mã TV:</span>
                        <span className="text-slate-700 font-semibold tracking-wide">
                          {member.memberId}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Button */}
                  <button
                    type="button"
                    onClick={() => openMemberLightbox(member)}
                    className="w-full mt-2 py-2 px-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-[#1749B5] border border-slate-200/80 hover:border-blue-200 text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Xem ảnh chi tiết</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-white/60 p-12 text-center space-y-3">
          <Users className="h-10 w-10 text-slate-300 mx-auto" />
          <h5 className="text-base font-bold text-slate-700">Không tìm thấy thành viên phù hợp</h5>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Không có kết quả nào khớp với từ khóa "{searchQuery}". Vui lòng thử tìm kiếm với tên hoặc MSSV khác.
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 text-[#1749B5] text-xs font-bold hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Xóa bộ lọc</span>
            </button>
          )}
        </div>
      )}

      {/* Lightbox Modal for Full Detail Image Inspection */}
      <ImageLightboxModal
        isOpen={lightboxData.isOpen}
        onClose={() => setLightboxData((prev) => ({ ...prev, isOpen: false }))}
        src={lightboxData.src}
        alt={lightboxData.alt}
        title={lightboxData.title}
        subtitle={lightboxData.subtitle}
        meta={lightboxData.meta}
      />
    </section>
  );
};
