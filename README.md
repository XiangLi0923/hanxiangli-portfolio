# 韩湘黎 · AI 产品作品集与在线交互演示总站

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/XiangLi0923/hanxiangli-portfolio)

本仓库托管韩湘黎的 **AI 产品作品集总站**以及全部 **6 款产品的独立拼音静态站点**（通过根目录 `render.yaml` Blueprint 一次部署至 Render 免费 Static Sites，零冷启动、24/7 HTTPS 可访问）。

## 站点清单（拼音主名称）

| 站点服务名 | 对应产品 | 静态发布目录 | 说明 |
|---|---|---|---|
| `hanxiangli-zuopinji` | **作品集总站** | `hub` | 汇总 6 款产品、支持页内沉浸试玩抽屉、新窗打开与一页简历 PDF 查看 |
| `shixu` | **食序 FORKCAST** | `apps/shixu` | 校园 C+B 决策与人工审批 3 vs 0 份交互沙盒 + 线上 Render 后端入口 |
| `lingban` | **灵伴 LINGBAN** | `apps/lingban` | 320ms 无焦点悬停查额度交互模拟 + 浮光岛实拍巡览 + Windows Release 下载 |
| `zhishi` | **知适 ZhiShi** | `apps/zhishi` | 「原文不改、入口不同」点词/读懂梯子/写作检查 + 教师热力图交互示意 |
| `alidetu` | **阿莉的图 v1.2.2** | `apps/alidetu` | 真实端侧 U²-Net ONNX 抠图 + 失败回退 + CIELAB 拼豆图纸导出 Web 版 |
| `maimaishili` | **麦麦食历** | `apps/maimaishili` | 真实「懂你 / 稳妥 / 惊喜」三方案点餐决策魔盒（离线快照） |
| `aliqiqiaoban` | **阿莉七巧板** | `apps/aliqiqiaoban` | 真实 2D/3D 板材下料排样 + 余料守恒核算 + DXF R12 导出单文件工具 |

> **注**：Render 免费 Static Site 域名全网唯一；若某个极短拼音（如 `shixu`）已被其他全球用户占用，Render 会在部署 Blueprint 时自动附加短后缀，所有站点仍可正常上线，且总站 `hub/` 内已内置完整 `demos/*` 副本保证 100% 即点即玩。

## 本地预览

```bash
python -m http.server 8080 --directory hub
# 打开 http://127.0.0.1:8080/
```
