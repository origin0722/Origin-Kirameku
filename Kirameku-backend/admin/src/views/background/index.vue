<script setup lang="ts">
import { ref, onMounted } from "vue";
import { message } from "@/utils/message";
import { getSiteConfig, updateSiteConfig, createSiteConfig } from "@/api/siteConfig";
import { uploadImage } from "@/api/album";

defineOptions({ name: "BackgroundIndex" });

// ========== 背景图片列表 ==========
const loading = ref(false);
const saving = ref(false);
const images = ref<string[]>([]);
const inputUrl = ref("");

const columns: TableColumnList = [
  { label: "序号", type: "index", width: 70 },
  {
    label: "预览",
    width: 100,
    slot: "preview"
  },
  { label: "图片 URL", prop: "url", minWidth: 300 },
  { label: "操作", fixed: "right", width: 180, slot: "operation" }
];

async function loadImages() {
  loading.value = true;
  try {
    const res = await getSiteConfig("bg_images");
    const v = (res as any)?.value;
    if (v) {
      images.value = typeof v === "string" ? JSON.parse(v) : v;
    } else {
      images.value = [];
    }
  } catch {
    // Key 不存在则使用空数组
    images.value = [];
  } finally {
    loading.value = false;
  }
}

async function saveImages() {
  saving.value = true;
  try {
    const value = JSON.stringify(images.value);
    try {
      // 先尝试更新
      await updateSiteConfig("bg_images", { value, description: "网站背景图片列表" });
    } catch (e: any) {
      // 404 表示 key 不存在，新建一个
      if (e?.response?.status === 404 || e?.status === 404) {
        await createSiteConfig({ key: "bg_images", value, description: "网站背景图片列表" });
      } else {
        throw e;
      }
    }
    message("保存成功", { type: "success" });
  } catch (e: any) {
    message(e?.message || "保存失败", { type: "error" });
  } finally {
    saving.value = false;
  }
}

function addUrl() {
  const url = inputUrl.value.trim();
  if (!url) return;
  if (images.value.includes(url)) {
    message("该 URL 已存在", { type: "warning" });
    return;
  }
  images.value.push(url);
  inputUrl.value = "";
  saveImages();
}

function removeImage(index: number) {
  images.value.splice(index, 1);
  saveImages();
}

function moveUp(index: number) {
  if (index <= 0) return;
  [images.value[index - 1], images.value[index]] = [images.value[index], images.value[index - 1]];
  saveImages();
}

function moveDown(index: number) {
  if (index >= images.value.length - 1) return;
  [images.value[index], images.value[index + 1]] = [images.value[index + 1], images.value[index]];
  saveImages();
}

// ========== 上传 ==========
const uploading = ref(false);

function compressImage(file: File): Promise<File> {
  if (file.type === "image/gif") return Promise.resolve(file);
  const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
  const quality = outputType === "image/png" ? undefined : 0.8;

  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSize = 2000;
        let w = img.width;
        let h = img.height;
        if (w <= maxSize && h <= maxSize) return resolve(file);
        if (w > h && w > maxSize) { h *= maxSize / w; w = maxSize; }
        else if (h > maxSize) { w *= maxSize / h; h = maxSize; }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          blob => resolve(blob ? new File([blob], file.name, { type: outputType }) : file),
          outputType,
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = reader.result as string;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

async function handleUpload(uploadFile: any) {
  const file = uploadFile.raw || uploadFile.file || uploadFile;
  if (!file) return;
  uploading.value = true;
  try {
    const compressed = await compressImage(file);
    const res = await uploadImage(compressed);
    if (images.value.includes(res.url)) {
      message("该图片已存在于列表中", { type: "warning" });
      return;
    }
    images.value.push(res.url);
    await saveImages();
    message("上传成功", { type: "success" });
  } catch (e: any) {
    message(e?.message || "上传失败", { type: "error" });
  } finally {
    uploading.value = false;
  }
}

onMounted(() => {
  loadImages();
});
</script>

<template>
  <div class="main-content">
    <el-card shadow="never">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="text-base font-medium">背景图片管理</span>
          <div class="flex items-center gap-2">
            <el-input
              v-model="inputUrl"
              placeholder="粘贴图片 URL"
              style="width: 360px"
              clearable
              @keyup.enter="addUrl"
            />
            <el-button type="primary" @click="addUrl">添加</el-button>
          </div>
        </div>
      </template>

      <!-- 上传区域 -->
      <el-upload
        drag
        :show-file-list="false"
        :http-request="() => {}"
        :before-upload="() => false"
        :on-change="handleUpload"
        accept="image/*"
        class="mb-4"
        style="width: 100%"
      >
        <div class="flex flex-col items-center justify-center py-4">
          <el-icon v-if="!uploading" class="text-3xl text-gray-400 mb-2">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z" />
            </svg>
          </el-icon>
          <el-icon v-else class="text-3xl text-blue-500 mb-2 is-loading">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0020 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 004 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z" />
            </svg>
          </el-icon>
          <span class="text-sm text-gray-500">{{ uploading ? "上传中..." : "拖拽图片到此处上传" }}</span>
        </div>
      </el-upload>

      <pure-table
        row-key="url"
        :data="images"
        :columns="columns"
        :loading="loading"
        border
        size="small"
      >
        <template #preview="{ row }">
          <el-image
            :src="row"
            fit="cover"
            style="width: 60px; height: 40px; border-radius: 6px"
            preview-teleported
            :preview-src-list="images"
            :initial-index="images.indexOf(row)"
          />
        </template>
        <template #url="{ row }">
          <span class="text-xs text-gray-600">{{ row }}</span>
        </template>
        <template #operation="{ $index }">
          <div class="flex items-center gap-1">
            <el-button size="small" text type="primary" @click="moveUp($index)" :disabled="$index === 0">
              ↑
            </el-button>
            <el-button size="small" text type="primary" @click="moveDown($index)" :disabled="$index === images.length - 1">
              ↓
            </el-button>
            <el-popconfirm title="确定删除该图片？" @confirm="removeImage($index)">
              <template #reference>
                <el-button size="small" text type="danger">删除</el-button>
              </template>
            </el-popconfirm>
          </div>
        </template>
      </pure-table>

      <div v-if="!loading && images.length === 0" class="text-center py-12 text-gray-400">
        暂无背景图片，上传或粘贴 URL 添加
      </div>

      <div class="mt-4 text-xs text-gray-400">
        共 {{ images.length }} 张背景图片 · 修改后自动保存
      </div>
    </el-card>
  </div>
</template>
