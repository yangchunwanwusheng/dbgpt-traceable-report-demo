/**
 * Shell derived from DB-GPT web/new-components/layout/Sider.tsx
 * and the repository's current datasource screen. Demo-only links are inert.
 */
import {
  CommentOutlined,
  ContainerOutlined,
  DatabaseOutlined,
  PlusOutlined,
  RobotOutlined,
  SearchOutlined,
  SettingOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';

export function DbGptSider() {
  return (
    <aside className='sidebar'>
      <img className='logo-image' src='./logo_zh_latest.png' alt='DB-GPT' />
      <img className='logo-small' src='./LOGO_SMALL.png' alt='DB-GPT' />
      <button className='new-task' type='button'><PlusOutlined />新建任务</button>
      <nav className='primary-nav' aria-label='DB-GPT 导航'>
        <a href='#explore'><CommentOutlined />Explore</a>
        <a href='#skills'><ThunderboltOutlined />Skills</a>
        <a href='#datasource'><DatabaseOutlined />数据源</a>
        <a href='#knowledge'><ContainerOutlined />知识库</a>
        <a href='#construct'><RobotOutlined />构建应用</a>
      </nav>
      <div className='task-list'>
        <div className='task-list__heading'><span>全部任务</span><SearchOutlined /></div>
        {['复购与退款分析', '销售趋势洞察', '用户分群与画像', '商品动销分析', '库存健康度分析'].map((task, index) => (
          <button className={index === 0 ? 'is-active' : ''} type='button' key={task}><i />{task}</button>
        ))}
      </div>
      <div className='sidebar-user'>
        <span className='sidebar-avatar'>db</span>
        <div><strong>dbgpt</strong><small>data assistant</small></div>
        <button className='sidebar-settings' type='button' aria-label='设置'><SettingOutlined /></button>
      </div>
    </aside>
  );
}
