/**
 * PVE API 客户端
 * 用于与 Proxmox VE 服务器进行通信
 */

class PVEClient {
  constructor(host, port = 8006, username = 'root@pam', password = '') {
    this.host = host;
    this.port = port;
    this.username = username;
    this.password = password;
    this.token = null;
    this.ticket = null;
    this.csrfToken = null;
  }

  /**
   * 认证并获取ticket
   */
  async authenticate() {
    try {
      const response = await this._request('/api2/json/access/ticket', {
        method: 'POST',
        body: JSON.stringify({
          username: this.username,
          password: this.password
        })
      });

      // PVE API 返回格式: {data: {ticket: "...", CSRFPreventionToken: "...", ...}}
      if (response.data && response.data.ticket) {
        this.ticket = response.data.ticket;
        this.csrfToken = response.data.CSRFPreventionToken;
        console.log(`[PVEClient] 认证成功: ${this.host}`);
        return true;
      }
      console.error('[PVEClient] 认证响应格式异常:', response);
      return false;
    } catch (error) {
      console.error('[PVEClient] 认证失败:', error.message);
      throw new Error(`PVE认证失败: ${error.message}`);
    }
  }

  /**
   * 发送请求到PVE API
   */
  async _request(path, options = {}) {
    const url = `https://${this.host}:${this.port}${path}`;
    const headers = {
      ...options.headers
    };

    // 如果body是URLSearchParams，让node-fetch自动设置Content-Type
    // 否则默认使用application/json
    if (options.body instanceof URLSearchParams) {
      console.log('[PVEClient] 使用URLSearchParams，Content-Type将由node-fetch自动设置');
    } else if (typeof options.body === 'string') {
      console.log('[PVEClient] body是字符串，设置为application/json');
      headers['Content-Type'] = 'application/json';
    } else if (options.body) {
      console.log('[PVEClient] body是其他类型，转换为JSON字符串');
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }

    // 如果已认证，添加ticket
    if (this.ticket) {
      headers['Cookie'] = `PVEAuthCookie=${this.ticket}`;
    }

    // 如果有CSRF token，添加到headers
    if (this.csrfToken && ['POST', 'PUT', 'DELETE'].includes(options.method)) {
      headers['CSRFPreventionToken'] = this.csrfToken;
    }

    // 在生产环境中应该验证SSL证书，但为了测试暂时忽略
    const https = require('https');
    const agent = new https.Agent({
      rejectUnauthorized: false
    });

    const fetchOptions = {
      ...options,
      headers,
      agent
    };

    const fetch = require('node-fetch').default || require('node-fetch');
    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    return response.json();
  }

  /**
   * 获取节点列表
   */
  async getNodes() {
    try {
      const response = await this._request('/api2/json/nodes');
      return response.data || [];
    } catch (error) {
      console.error('[PVEClient] 获取节点列表失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取节点状态
   */
  async getNodeStatus(node) {
    try {
      const response = await this._request(`/api2/json/nodes/${node}/status`);
      return response.data;
    } catch (error) {
      console.error('[PVEClient] 获取节点状态失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取虚拟机列表
   */
  async getVMs(node) {
    try {
      const response = await this._request(`/api2/json/nodes/${node}/qemu`);
      return response.data || [];
    } catch (error) {
      console.error('[PVEClient] 获取虚拟机列表失败:', error.message);
      throw error;
    }
  }

  /**
   * 创建虚拟机
   */
  async createVM(node, vmConfig) {
    try {
      // 构建URLSearchParams请求体（PVE API期望x-www-form-urlencoded格式）
      const params = new URLSearchParams();
      
      // 必需参数
      params.append('vmid', vmConfig.vmid || Math.floor(Math.random() * 9000) + 1000);
      params.append('name', vmConfig.name);
      params.append('cores', vmConfig.cores || 2);
      params.append('memory', (vmConfig.memory || 2) * 1024); // 转换为MB
      params.append('cpu', vmConfig.cpuType || 'host');
      params.append('net0', `model=${vmConfig.networkModel || 'virtio'},bridge=${vmConfig.bridge || 'vmbr0'}`);
      params.append('scsi0', `${vmConfig.storageId || 'local-lvm'}:${vmConfig.disk || 20}`);
      
      // BIOS参数：PVE API期望'seabios'或'ovmf'，而不是'UEFI'
      const biosValue = (vmConfig.bios || 'UEFI').toLowerCase();
      params.append('bios', biosValue === 'uefi' ? 'ovmf' : 'seabios');
      
      // 操作系统类型：PVE API有特定枚举值
      const osTypeMapping = {
        'debian-11': 'l26',
        'ubuntu-22.04': 'l26',
        'ubuntu-20.04': 'l26',
        'centos-8': 'l26',
        'windows-11': 'win11',
        'other': 'other'
      };
      const ostypeValue = osTypeMapping[vmConfig.os] || 'l26';
      params.append('ostype', ostypeValue);
      
      // 可选参数
      params.append('agent', vmConfig.agent || 1);
      params.append('balloon', vmConfig.balloon || 0);
      params.append('sockets', vmConfig.sockets || 1);
      if (vmConfig.description) {
        params.append('description', vmConfig.description);
      }

      // Cloud-init配置
      // 注意：PVE的cloud-init需要创建IDE磁盘，这个在创建VM时不通过cloudinit参数
      // 真正的cloud-init需要后续通过ciuser、cipassword、sshkeys等参数配置
      if (vmConfig.cloudInit) {
        // 不使用cloudinit参数，而是配置cloud-init相关参数
        if (vmConfig.sshPublicKey) {
          params.append('sshkeys', vmConfig.sshPublicKey);
        }
        if (vmConfig.cloudUserName) {
          params.append('cipassword', vmConfig.cloudPassword || '');
          params.append('ciuser', vmConfig.cloudUserName);
        }
      }

      const url = `/api2/json/nodes/${node}/qemu`;
      
      const response = await this._request(url, {
        method: 'POST',
        body: params
      });

      console.log(`[PVEClient] 虚拟机创建成功: ${vmConfig.name} on ${node}`);
      return response.data;
    } catch (error) {
      console.error('[PVEClient] 创建虚拟机失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取虚拟机配置
   */
  async getVMConfig(node, vmid) {
    try {
      const response = await this._request(`/api2/json/nodes/${node}/qemu/${vmid}/config`);
      return response.data;
    } catch (error) {
      console.error('[PVEClient] 获取虚拟机配置失败:', error.message);
      throw error;
    }
  }

  /**
   * 获取虚拟机状态
   */
  async getVMStatus(node, vmid) {
    try {
      const response = await this._request(`/api2/json/nodes/${node}/qemu/${vmid}/status/current`);
      return response.data;
    } catch (error) {
      console.error('[PVEClient] 获取虚拟机状态失败:', error.message);
      throw error;
    }
  }

  /**
   * 启动虚拟机
   */
  async startVM(node, vmid) {
    try {
      await this._request(`/api2/json/nodes/${node}/qemu/${vmid}/status/start`, {
        method: 'POST'
      });
      console.log(`[PVEClient] 虚拟机启动成功: ${vmid}`);
      return true;
    } catch (error) {
      console.error('[PVEClient] 启动虚拟机失败:', error.message);
      throw error;
    }
  }

  /**
   * 停止虚拟机
   */
  async stopVM(node, vmid) {
    try {
      await this._request(`/api2/json/nodes/${node}/qemu/${vmid}/status/stop`, {
        method: 'POST'
      });
      console.log(`[PVEClient] 虚拟机停止成功: ${vmid}`);
      return true;
    } catch (error) {
      console.error('[PVEClient] 停止虚拟机失败:', error.message);
      throw error;
    }
  }

  /**
   * 删除虚拟机
   */
  async deleteVM(node, vmid) {
    try {
      await this._request(`/api2/json/nodes/${node}/qemu/${vmid}`, {
        method: 'DELETE'
      });
      console.log(`[PVEClient] 虚拟机删除成功: ${vmid}`);
      return true;
    } catch (error) {
      console.error('[PVEClient] 删除虚拟机失败:', error.message);
      throw error;
    }
  }

  /**
   * 更新虚拟机配置
   */
  async updateVMConfig(node, vmid, config) {
    try {
      const params = new URLSearchParams();
      
      if (config.name) params.append('name', config.name);
      if (config.cores) params.append('cores', config.cores);
      if (config.memory) params.append('memory', config.memory * 1024);
      
      const queryString = params.toString();
      const url = `/api2/json/nodes/${node}/qemu/${vmid}/config${queryString ? '?' + queryString : ''}`;
      
      await this._request(url, {
        method: 'PUT'
      });
      
      console.log(`[PVEClient] 虚拟机配置更新成功: ${vmid}`);
      return true;
    } catch (error) {
      console.error('[PVEClient] 更新虚拟机配置失败:', error.message);
      throw error;
    }
  }
}

module.exports = PVEClient;
