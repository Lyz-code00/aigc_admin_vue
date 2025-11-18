<template>
  <ContentWrap>
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="案例标题" prop="title">
            <el-input v-model="formData.title" placeholder="请输入案例标题" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="类别" prop="categoryCode">
            <el-select v-model="formData.categoryCode" placeholder="选择类别" style="width: 100%">
              <el-option
                v-for="category in getIntDictOptions(DICT_TYPE.TRAINING_CASE_CATEGORY)"
                :key="category.value"
                :label="category.label"
                :value="String(category.value)"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="标签" prop="label">
            <el-input v-model="formData.label" placeholder="请输入标签，多个标签用逗号分隔" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio
                v-for="item in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
                :key="item.value"
                :label="item.value"
              >
                {{ item.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="案例内容" prop="content">
        <Editor v-model="formData.content" :editor-config="editorConfig" height="500px" />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="submitForm" :loading="formLoading">
          {{ formData.id ? '更新' : '创建' }}
        </el-button>
        <el-button @click="goBack">返回</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'

defineOptions({ name: 'CaseForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const { currentRoute, push } = useRouter() // 路由
const { params } = currentRoute.value
import * as CaseApi from '@/api/AIGC/case/caseManagement'
import type { CaseBaseVO } from '@/api/AIGC/case/caseManagement'
import { Editor } from '@/components/Editor'
import { IEditorConfig } from '@wangeditor/editor'
import { getAccessToken, getTenantId } from '@/utils/auth'

const formLoading = ref(false) // 表单地加载中
// 编辑器配置
const UPLOAD_URL =
  import.meta.env.VITE_BASE_URL + import.meta.env.VITE_API_URL + '/infra/file/upload' // 使用通用的文件上传地址
const editorConfig = {
  uploadImgShowBase64: true, // 使用 base64 显示图片
  MENU_CONF: {
    uploadImage: {
      server: UPLOAD_URL,
      maxFileSize: 5 * 1024 * 1024, // 5MB
      maxNumberOfFiles: 10,
      allowedFileTypes: ['image/*'],
      meta: {},
      metaWithUrl: true,
      headers: {
        Accept: '*',
        Authorization: 'Bearer ' + getAccessToken(),
        'tenant-id': getTenantId()
      },
      withCredentials: true,
      timeout: 30 * 1000,
      fieldName: 'file',
      onFailed(file: File, res: any) {
        alert(res.message)
        console.log('onFailed', file, res)
      },
      onError(file: File, err: any, res: any) {
        alert(err.message)
        console.error('onError', file, err, res)
      },
      customInsert(res: any, insertFn: (url: string, alt: string, href: string) => void) {
        if (res.code === 0 && res.data) {
          insertFn(res.data, 'image', res.data)
        } else {
          message.error('图片上传失败')
        }
      }
    },
    uploadVideo: {
      server: UPLOAD_URL,
      maxFileSize: 300 * 1024 * 1024, // 300M
      maxNumberOfFiles: 5,
      allowedFileTypes: ['video/*'],
      headers: {
        Accept: '*',
        Authorization: 'Bearer ' + getAccessToken(),
        'tenant-id': getTenantId()
      },
      withCredentials: true,
      timeout: 30 * 1000,
      fieldName: 'file',
      // 上传前校验并友好提示
      /*  onBeforeUpload(file: File) {
        console.log(file,'这是上传视频前')
        const isLt10M = file.size <= 40 * 1024 * 1024
        console.log(file.size,'文件大小')
        if (!isLt10M) {
          message.warning('视频大小不能超过 20MB')
          return false
        }
        return file
      }, */
      onError() {
        message.warning('视频大小不能超过 300MB')
      },
      // 将服务端返回的视频 URL 插入到编辑器
      customInsert(res: any, insertFn: (url: string, alt: string, href: string) => void) {
        if (res.code === 0 && res.data) {
          insertFn(res.data, 'mp4', res.data)
        } else {
          message.error('视频上传失败')
        }
      }
    }
  }
} as Partial<IEditorConfig>

const formData = ref<Partial<CaseBaseVO>>({
  id: undefined,
  title: '',
  categoryCode: '',
  categoryName: '',
  label: '',
  type: '2', // 默认在线文档
  content: '',
  fileUrl: '',
  status: 1
})
const formRules = reactive({
  title: [{ required: true, message: '案例标题不能为空', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '请选择类别', trigger: 'change' }],
  content: [{ required: true, message: '案例内容不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

/** 获取案例详情 */
const getCase = async (id: number) => {
  formLoading.value = true
  try {
    formData.value = await CaseApi.getCaseBaseDetail(id)
  } catch (error) {
    message.error('获取案例详情失败')
  } finally {
    formLoading.value = false
  }
}

/** 提交表单 */
const submitForm = async () => {
  // 校验表单
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    // 设置类别名称（基于字典项）
    const dictOptions = getIntDictOptions(DICT_TYPE.TRAINING_CASE_CATEGORY)
    const matchedCategory = dictOptions.find(
      (item) => String(item.value) === String(formData.value.categoryCode)
    )
    formData.value.categoryName = matchedCategory ? matchedCategory.label : ''

    if (formData.value.id) {
      await CaseApi.updateCaseBase(formData.value as CaseBaseVO)
      message.success('案例更新成功')
    } else {
      await CaseApi.createCaseBase(formData.value as CaseBaseVO)
      message.success('案例创建成功')
    }
    goBack()
  } catch (error) {
    message.error(formData.value.id ? '更新失败' : '创建失败')
  } finally {
    formLoading.value = false
  }
}

/** 返回 */
const goBack = () => {
  push({ name: 'CaseIndex' })
}

/** 初始化 **/
onMounted(async () => {
  if (params.id) {
    await getCase(parseInt(params.id as string))
  }
})
</script>
<style>
.border-solid {
  border-style: solid;
  color: #999;
}
</style>
