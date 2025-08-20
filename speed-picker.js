class Picker {
  constructor(options) {
    // 基础配置
    this.container = document.querySelector(options.container);
    this.itemsContainer = document.getElementById("pickerItems");
    this.min = options.min || 0;
    this.max = options.max || 20;
    this.step = options.step || 1;
    this.value = options.value || this.min;
    this.onChange = options.onChange || function () {};

    // 布局相关
    this.itemHeight = options.itemHeight || 40;
    this.minOffset = 0;
    this.maxOffset = 0;
    this.currentOffset = 0;

    this.init();
  }

  /**
   * 初始化选择器
   * 创建选项、计算限制、设置初始值和按钮事件
   */
  init() {
    this.createItems();
    this.calculateLimits();
    this.setValue(this.value, true);
  }

  /**
   * 创建选择器选项
   * 根据min、max和step生成数值选项
   */
  createItems() {
    this.itemsContainer.innerHTML = "";
    // 创建实际可选项
    for (let i = this.min; i <= this.max; i += this.step) {
      const item = document.createElement("div");
      item.className = "picker-item";
      item.textContent = i;
      item.dataset.value = i;
      this.itemsContainer.appendChild(item);
      // 添加点击选择功能
      item.addEventListener("click", () => {
        this.setValue(i);
      });
    }
  }

  /**
   * 计算选择器的滚动限制
   * 确定最大和最小偏移量，用于限制滚动范围
   */
  calculateLimits() {
    const containerHeight = this.container.offsetHeight;
    const items = this.itemsContainer.querySelectorAll(
      ".picker-item:not(.filler)"
    );
    const actualItemCount = items.length;
    // 计算最小和最大偏移量，确保精确对齐
    this.maxOffset = containerHeight / 2 - this.itemHeight / 2;
    this.minOffset = this.maxOffset - (actualItemCount - 1) * this.itemHeight;
  }

  /**
   * 更新选中项的样式
   * 根据当前值更新对应选项的选中状态样式
   */
  updateSelectedValue() {
    const items = this.itemsContainer.querySelectorAll(
      ".picker-item:not(.filler)"
    );
    items.forEach((item) => {
      // 根据距离中心的位置调整样式
      if (item.dataset.value === this.value.toString()) {
        item.classList.add("selected");
      } else {
        item.classList.remove("selected");
      }
    });
  }

  /**
   * 设置选择器的值
   * @param {number|string} value - 要设置的值，可以是数字或数字字符串
   * @param {boolean} immediate - 是否立即更新，不使用过渡动画
   */
  setValue(value, immediate = false) {
    // 类型转换和验证
    if (typeof value !== "number") {
      value = parseFloat(value);
      if (isNaN(value)) {
        console.error("错误: 传入的值无法转换为有效数字");
        return;
      }
    }

    // 限制值在min和max之间
    value = Math.min(this.max, Math.max(this.min, value));
    console.log("setValue:", value);

    const items = this.itemsContainer.querySelectorAll(
      ".picker-item:not(.filler)"
    );
    let targetIndex = 0;

    // 优化索引查找逻辑
    const targetStep = Math.floor(value / this.step);
    for (let i = 0; i < items.length; i++) {
      const itemStep = Math.floor(
        parseFloat(items[i].dataset.value) / this.step
      );
      if (itemStep === targetStep) {
        targetIndex = i;
        break;
      }
    }

    this.value = value;

    // 计算并应用位置变换
    const transformAct = () => {
      const containerHeight = this.container.offsetHeight;

      // 计算步进内的偏移量
      const stepProgress = (value % this.step) / this.step;
      const stepOffset = Math.round(stepProgress * this.itemHeight);

      // 计算目标偏移量
      const targetOffset =
        this.maxOffset -
        targetIndex * this.itemHeight -
        containerHeight / 2 -
        stepOffset;

      this.currentOffset = targetOffset;

      // 应用变换
      if (immediate) this.itemsContainer.style.transition = "none";
      this.itemsContainer.style.transform = `translateY(${targetOffset}px)`;

      if (immediate) {
        // 强制重绘
        this.itemsContainer.offsetHeight;
        this.itemsContainer.style.transition = "";
      }
    };

    // 执行变换和更新
    transformAct();
    this.updateSelectedValue();
    this.onChange(this.value);
  }
}
