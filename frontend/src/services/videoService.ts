/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VideoItem {
  id: string;
  title: string;
  embed_url: string;
  thumbnail: string;
  channel_title: string;
  duration?: string;
}

export interface DialectVideos {
  dialect: string;
  music: VideoItem[];
  shorts: VideoItem[];
  documentaries: VideoItem[];
}

// Mock video data
const mockVideos: { [key: string]: DialectVideos } = {
  cantonese: {
    dialect: 'Cantonese',
    music: [
      {
        id: '1',
        title: 'BEYOND【海闊天空】Music Video (粵) (HD)',
        embed_url: 'https://www.youtube.com/embed/qu_FSptjRic',
        thumbnail: 'https://i.ytimg.com/vi/qu_FSptjRic/hqdefault.jpg',
        channel_title: '澳石唱片 ROCK RECORDS',
      },
      {
        id: '2',
        title: 'G.E.M. 鄧紫棋 - 喜歡你 Official MV [HD]',
        embed_url: 'https://www.youtube.com/embed/4OqXWzekVw4',
        thumbnail: 'https://i.ytimg.com/vi/4OqXWzekVw4/hqdefault.jpg',
        channel_title: 'GEMblog',
      },
      {
        id: '3',
        title: '任賢齊 Richie Jen【心太軟 Too softhearted】Official Music Video(4K)',
        embed_url: 'https://www.youtube.com/embed/ZSWeurc1yMw',
        thumbnail: 'https://i.ytimg.com/vi/ZSWeurc1yMw/hqdefault.jpg',
        channel_title: '澳石唱片 ROCK RECORDS',
      },
      {
        id: '4',
        title: '黃明志 Ft. 陳芳語【玻璃心】(Official Music Video)',
        embed_url: 'https://www.youtube.com/embed/-Rp7UPbhErE',
        thumbnail: 'https://i.ytimg.com/vi/-Rp7UPbhErE/hqdefault.jpg',
        channel_title: 'Namewee',
      },
      {
        id: '5',
        title: '周華健 Wakin Chau【朋友 Friends】Official Music Video',
        embed_url: 'https://www.youtube.com/embed/6lbPgfKK7m4',
        thumbnail: 'https://i.ytimg.com/vi/6lbPgfKK7m4/hqdefault.jpg',
        channel_title: '澳石唱片 ROCK RECORDS',
      }
    ],
    shorts: [
      {
        id: 'short1',
        title: 'How Malaysian Chinese people communicate #shorts #reels #fyp #memes #funny #malaysia',
        embed_url: 'https://www.youtube.com/embed/WIQHt_RGruc',
        thumbnail: 'https://i.ytimg.com/vi/WIQHt_RGruc/hqdefault.jpg',
        channel_title: 'The Perms - Planes',
      },
      {
        id: 'short2',
        title: 'Why Jimmy O. Yang Loves Cantonese',
        embed_url: 'https://www.youtube.com/embed/QbNAK1mxZsc',
        thumbnail: 'https://i.ytimg.com/vi/QbNAK1mxZsc/hqdefault.jpg',
        channel_title: 'Jimmy O Yang',
      },
      {
        id: 'short3',
        title: 'Cantonese is so easy to learn',
        embed_url: 'https://www.youtube.com/embed/syS9RMV2S0M',
        thumbnail: 'https://i.ytimg.com/vi/syS9RMV2S0M/hqdefault.jpg',
        channel_title: 'Canto to Mando',
      },
      {
        id: 'short4',
        title: '#short 黃子韋金句|What\'s generation gap?|Learn Cantonese Through TV drama',
        embed_url: 'https://www.youtube.com/embed/-tFbjEpJYHw',
        thumbnail: 'https://i.ytimg.com/vi/-tFbjEpJYHw/hqdefault.jpg',
        channel_title: 'Dope Chinese with Gloria',
      }
    ],
    documentaries: []
  },
  hokkien: {
    dialect: 'Hokkien',
    music: [
      {
        id: '1',
        title: 'Nanyin Echoes - Classical String Ensemble',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJwcp5vijpyOBwN9FvVXwp0BX_weCop-dxNheFag3pSizyO0bW_YmARs616QxXeT5rgwULB37Pi9JgIstB8dT_yjlu9bGUDUL8fTiVfcFh5gbDftcFgJLwaE_C8vTiH6jy-eGY4jylzuBFsTOQn2nHKhgOz2Y9nsMCo9YQnooiRhF-r6ZTCd1AZc7239-oeifba5qcBAPaMLEZvrMjvvRE8VONTqnV49QNFVtWD8fjVYge7AMZT03wuqNV7xWEqHfmBAtMT8vWCiXA',
        channel_title: 'Classical String Ensemble • Quanzhou',
        duration: '04:32'
      },
      {
        id: '2',
        title: 'Harbor Moon - Folk Ballad',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAJ4fzNme-PTq576KY76wR6sp-S2TTyIetNC_Sd5GPZxNbIRZvAJQG6Lu55IxOx65mTGq-dXMS6McD2w_sKXbTRZFtTiXs2MevGelvJrF-5ttwABigLx9Z3lMGvQmq6_7A89bo5R-mA99_W7Jr5Xpx44AOTjVi7vb8lYVwGDt25EKFsTsdkb3gabTgnjk3aQVniMypr4lg0fBz2RHd9e02ODDlxeqAZx_vDbKQ3DOkqXjfdpEYLkU5Gw4CBOPs_bB_hxgomyp5QuNCG',
        channel_title: 'Folk Ballad • Xiamen Port',
        duration: '03:58'
      }
    ],
    shorts: [
      {
        id: 'short1',
        title: 'Shanghai Slang 101',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDosV2sxDTlKNbA7KFWMH90JVmv-lzNGIxSQhR593N2uS_kiwiOgK1l_eqUHZPrcz2j7_TWC7vlfNwdAW291yBzR_ggaSfTGqu7CI7KjpZSoTWYCJEvoDamC5Fm9EanuyHStmjiJUGyec8IOHtAZBeD4AEGmeeUBD_i91j753sPyiFju7486gZfD_HqZgOu_RmbSRBmDjdp7cR2jCy8b4a0phTNwaaxcV8OnIg7OV8MZp9GlZngv7OF3DycNVDzUU75pFzc6FhiCv56',
        channel_title: 'LangHub',
        duration: '0:45'
      },
      {
        id: 'short2',
        title: 'The Tea Ceremony',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJd27pVWLSWiLDVcceVYKlKl2na50CW_hjAe24HXK9SncR9Imh0fRar-REK3yT5Qcnmq-ZB0T3PcbqtbIoD5Wfb1wVeyMisiXemJlyxVjUF-9c5NvPdURUJcAye5vtHegg2iuFSj_7idXLloMvZaYUhmQVZXEgqUlVz7RER0dJqYmjg4Zl28b-wwbg3wvqBzpWknkblB-MGTEhtruUPEuhA4GlgDglsNYD_IKTicu7PboctiCjET-NGbqD9-p-XDIYVYU11vMwc0Q2',
        channel_title: 'LangHub',
        duration: '0:52'
      },
      {
        id: 'short3',
        title: 'Dining Etiquette',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBIZhix5iWmuhZTRH9hfbrHfa8PvJBfZgIF528kle5n5LiLKxohUoS2qYlSe9ZL_mCvkWm830DcZYvP4DB6ksduodwKxI6yaO3QgNReJRgSrHtxqTC_UGANieyovU8T2SakyPZ3ZGCfs0W9BdDIVo7NfuZx0UD8rwo6qtIizk7AWddlK5dKz_rLdDKpoP2ZMApOoOGJi5-0u2_uruEe7zlXW2jrM4fAgnzeS-VHvDR1J7oVhVezfqWroVoboTRCx2Z8bPelU6BjfsoT',
        channel_title: 'LangHub',
        duration: '1:08'
      },
      {
        id: 'short4',
        title: 'Fabrics of History',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaB3hiNvTJPjnlvX3RRX7F-6ldXsUshyg8hpx0s5vwEcwctePbUNSmUJ-_u8ptyNmHgzpP9-MChLsLTBo_xnqhNaUXmz_gXRkXRMfPerG6fI246_typ6Fu7ly55wAbkg5j8qfXNyUtCfxxLlBo8Qm-ubMnHITGKjtbTT5j-bfk4h1zrOfK5k2dZe-E1ssjKs1mRZF1SCruYH3_3nOQozeslXjRB2A8-XiZT2ohcqN9_ZIpS7OYQ8TUCtJx_ZxQE-0yfmnZaeswGM8',
        channel_title: 'LangHub',
        duration: '1:24'
      }
    ],
    documentaries: [
      {
        id: 'doc1',
        title: 'Tea Ceremony Ritual',
        embed_url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLIZjKJCqr5babgxKeFvqCfJEECMkVkp58RAS9j6MpL9DzZhLbiKCK10v87nemE4n2JIo4G0i70sPNelU3xNGh0Y5fm33unbVucFQwTS1_qumpi26qHwwdSxT7uGtPdTbyhtDN4_UitiJ9vMKzeymuNkQC9NCkoSZsFpyi72VnbtSG58OSLWZE9seENTdlz3NsftUSIVIgz1oMowvRnXI6JRlgLUzIZA-INkF9Oy69eQ_3DDoBV5KhzNoDaacEBgfje5b5etf0-aDg',
        channel_title: 'Documentary • YouTube',
        duration: '12:45'
      }
    ]
  }
};

// Fetch videos for a specific dialect from AWS API
export async function fetchVideos(dialect: string = 'hokkien'): Promise<DialectVideos | null> {
  try {
    const apiEndpoint = 'https://4u41d94776.execute-api.ap-southeast-1.amazonaws.com/default/getVideos';
    
    // Create abort controller with 5 second timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    try {
      const response = await fetch(
        `${apiEndpoint}?dialect=${encodeURIComponent(dialect)}`,
        { 
          signal: controller.signal,
          headers: { 'Content-Type': 'application/json' }
        }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        console.warn(`Failed to fetch videos from API for dialect: ${dialect}, status: ${response.status}`);
        // Fallback to mock data
        return mockVideos[dialect.toLowerCase()] || null;
      }
      
      const data = await response.json() as DialectVideos;
      
      // Ensure the data matches our expected format
      if (data && data.dialect && Array.isArray(data.music) && Array.isArray(data.shorts)) {
        // Add ids if missing
        if (data.music.length > 0 && !data.music.every((v: VideoItem) => v.id)) {
          data.music = data.music.map((v: VideoItem, idx: number) => ({
            ...v,
            id: v.id || `music-${idx}`
          }));
        }
        if (data.shorts.length > 0 && !data.shorts.every((v: VideoItem) => v.id)) {
          data.shorts = data.shorts.map((v: VideoItem, idx: number) => ({
            ...v,
            id: v.id || `short-${idx}`
          }));
        }
        if (!data.documentaries) {
          data.documentaries = [];
        } else if (data.documentaries.length > 0 && !data.documentaries.every((v: VideoItem) => v.id)) {
          data.documentaries = data.documentaries.map((v: VideoItem, idx: number) => ({
            ...v,
            id: v.id || `doc-${idx}`
          }));
        }
        
        console.log(`Successfully fetched ${data.dialect} videos from API`);
        return data;
      }
      
      // Fallback if data format is incorrect
      console.warn(`Invalid data format from API for dialect: ${dialect}`);
      return mockVideos[dialect.toLowerCase()] || null;
    } catch (fetchError) {
      clearTimeout(timeoutId);
      if (fetchError instanceof Error && fetchError.name === 'AbortError') {
        console.warn(`API request timeout for dialect: ${dialect}`);
      } else {
        console.warn(`Error fetching from API for dialect ${dialect}:`, fetchError);
      }
      // Fallback to mock data on any fetch error
      return mockVideos[dialect.toLowerCase()] || null;
    }
  } catch (error) {
    console.error(`Unexpected error fetching videos for dialect ${dialect}:`, error);
    // Final fallback to mock data
    return mockVideos[dialect.toLowerCase()] || null;
  }
}

// Get available dialects
export function getAvailableDialects(): string[] {
  return Object.keys(mockVideos);
}
