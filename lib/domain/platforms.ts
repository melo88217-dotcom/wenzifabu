import type { PlatformId } from "./types";

export interface PlatformDefinition {
  id: PlatformId;
  name: string;
  shortName: string;
  priority: "P0";
  color: string;
  description: string;
  defaultPublisherUrl: string;
}

export const platforms: PlatformDefinition[] = [
  {
    id: "website",
    name: "公司官网",
    shortName: "官",
    priority: "P0",
    color: "#173f35",
    defaultPublisherUrl: "",
    description: "权威原文与公开内容源"
  },
  {
    id: "toutiao",
    name: "头条号",
    shortName: "头",
    priority: "P0",
    color: "#ef4c41",
    defaultPublisherUrl: "https://mp.toutiao.com/",
    description: "公开长图文分发"
  },
  {
    id: "baijiahao",
    name: "百家号",
    shortName: "百",
    priority: "P0",
    color: "#3f77f1",
    defaultPublisherUrl: "https://baijiahao.baidu.com/",
    description: "百度体系企业内容"
  },
  {
    id: "sohu",
    name: "搜狐号",
    shortName: "搜",
    priority: "P0",
    color: "#dc4e41",
    defaultPublisherUrl: "https://mp.sohu.com/",
    description: "公开文章页分发"
  },
  {
    id: "zhihu",
    name: "知乎机构号",
    shortName: "知",
    priority: "P0",
    color: "#2f6fde",
    defaultPublisherUrl: "https://www.zhihu.com/creator",
    description: "机构文章与专业回答"
  },
  {
    id: "wechat",
    name: "微信公众号",
    shortName: "微",
    priority: "P0",
    color: "#24a05a",
    defaultPublisherUrl: "https://mp.weixin.qq.com/",
    description: "品牌私域长图文"
  },
  {
    id: "zhuxiaobang",
    name: "住小帮",
    shortName: "住",
    priority: "P0",
    color: "#f39a39",
    defaultPublisherUrl: "",
    description: "家装文章与整屋内容"
  }
];

export const platformMap = Object.fromEntries(
  platforms.map((platform) => [platform.id, platform])
) as Record<PlatformId, PlatformDefinition>;
