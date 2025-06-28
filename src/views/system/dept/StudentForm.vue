<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="800px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="学号" prop="username">
            <el-input 
              v-model="formData.username" 
              placeholder="请输入学号"
              :disabled="formType === 'update'"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="学生姓名" prop="nickname">
            <el-input v-model="formData.nickname" placeholder="请输入学生姓名" />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="手机号" prop="mobile">
            <el-input v-model="formData.mobile" placeholder="请输入手机号" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="formData.email" placeholder="请输入邮箱" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属班级" prop="deptId">
            <el-tree-select
              v-model="formData.deptId"
              :data="classOptions"
              :props="{ label: 'name', value: 'id', children: 'children' }"
              check-strictly
              placeholder="请选择班级"
              default-expand-all
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="性别" prop="sex">
            <el-select v-model="formData.sex" placeholder="请选择性别">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.SYSTEM_USER_SEX)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20" v-if="formType === 'create'">
        <el-col :span="12">
          <el-form-item label="密码" prop="password">
            <el-input 
              v-model="formData.password" 
              type="password" 
              placeholder="请输入密码"
              show-password
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input 
              v-model="formData.confirmPassword" 
              type="password" 
              placeholder="请确认密码"
              show-password
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-select v-model="formData.status" placeholder="请选择状态">
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="入学时间" prop="loginDate">
            <el-date-picker
              v-model="formData.loginDate"
              type="date"
              placeholder="请选择入学时间"
              value-format="YYYY-MM-DD"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="备注" prop="remark">
        <el-input 
          v-model="formData.remark" 
          type="textarea" 
          :rows="3"
          placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as UserApi from '@/api/system/user'
import * as DeptApi from '@/api/system/dept'
import { CommonStatusEnum } from '@/utils/constants'
import { FormRules } from 'element-plus'

defineOptions({ name: 'SystemStudentForm' })

interface Props {
  classList: any[]
}

const props = defineProps<Props>()

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined as number | undefined,
  username: '',
  nickname: '',
  mobile: '',
  email: '',
  deptId: undefined as number | undefined,
  postIds: [] as string[],
  sex: 1,
  avatar: '',
  loginIp: '',
  password: '',
  confirmPassword: '',
  status: CommonStatusEnum.ENABLE,
  loginDate: new Date(),
  createTime: new Date(),
  remark: ''
})

// 表单校验规则
const formRules = reactive<FormRules>({
  username: [
    { required: true, message: '学号不能为空', trigger: 'blur' },
    { min: 4, max: 20, message: '学号长度必须介于 4 和 20 之间', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '学生姓名不能为空', trigger: 'blur' },
    { min: 2, max: 10, message: '姓名长度必须介于 2 和 10 之间', trigger: 'blur' }
  ],
  mobile: [
    { pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change'] }
  ],
  deptId: [
    { required: true, message: '所属班级不能为空', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '密码不能为空', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度必须介于 6 和 20 之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '确认密码不能为空', trigger: 'blur' },
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value !== formData.value.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  status: [
    { required: true, message: '状态不能为空', trigger: 'blur' }
  ]
})

const formRef = ref() // 表单 Ref
const classOptions = ref<DeptApi.DeptVO[]>([]) // 班级选项

/** 打开弹窗 */
const open = async (type: string, id?: number, classId?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增学生' : '修改学生'
  formType.value = type
  resetForm()
  
  // 设置默认班级
  if (classId && type === 'create') {
    formData.value.deptId = classId
  }
  
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      const userData = await UserApi.getUser(id)
      formData.value = {
        ...formData.value,
        ...userData,
        confirmPassword: ''
      }
    } finally {
      formLoading.value = false
    }
  }
  
  // 获取班级列表
  await getClassOptions()
  
  // 动态设置表单验证规则
  if (type === 'update') {
    // 编辑时不需要密码验证
    delete formRules.password
    delete formRules.confirmPassword
  } else {
    // 新增时需要密码验证
    formRules.password = [
      { required: true, message: '密码不能为空', trigger: 'blur' },
      { min: 6, max: 20, message: '密码长度必须介于 6 和 20 之间', trigger: 'blur' }
    ]
    formRules.confirmPassword = [
      { required: true, message: '确认密码不能为空', trigger: 'blur' },
      {
        validator: (rule: any, value: any, callback: any) => {
          if (value !== formData.value.password) {
            callback(new Error('两次输入的密码不一致'))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ]
  }
}

defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  
  // 提交请求
  formLoading.value = true
  try {
    const { confirmPassword, ...submitData } = formData.value
    
    if (formType.value === 'create') {
      await UserApi.createUser(submitData as UserApi.UserVO)
      message.success('创建学生成功')
    } else {
      await UserApi.updateUser(submitData as UserApi.UserVO)
      message.success('更新学生成功')
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined as number | undefined,
    username: '',
    nickname: '',
    mobile: '',
    email: '',
    deptId: undefined as number | undefined,
    postIds: [] as string[],
    sex: 1,
    avatar: '',
    loginIp: '',
    password: '',
    confirmPassword: '',
    status: CommonStatusEnum.ENABLE,
    loginDate: new Date(),
    createTime: new Date(),
    remark: ''
  }
  formRef.value?.resetFields()
}

/** 获取班级选项 */
const getClassOptions = async () => {
  try {
    const data = await DeptApi.getSimpleDeptList()
    classOptions.value = data
  } catch (error) {
    console.error('获取班级列表失败:', error)
  }
}
</script> 