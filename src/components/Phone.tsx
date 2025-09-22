import {
  Button,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Card,
  List,
  Popconfirm,
  Modal,
} from "antd";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { memo, useState } from "react";
import { api } from "../api";

interface Product {
  id: string;
  title: string;
  price: number;
  imageUrl: string;
  memories: string[];
  isDelivery: boolean;
}

const memoryOptions = ["512gb", "256gb", "128gb"];

const Phones = () => {
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const client = useQueryClient();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const { data, isLoading } = useQuery<Product[]>({
    queryKey: ["blog"],
    queryFn: () => api.get("/blog").then((res) => res.data),
  });

  const createProduct = useMutation({
    mutationFn: (body: Omit<Product, "id">) =>
      api.post("/blog", body).then((res) => res.data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["blog"] });
      form.resetFields();
    },
  });

  const deleteProduct = useMutation({
    mutationFn: (id: string) =>
      api.delete(`/blog/${id}`).then((res) => res.data),
    onSuccess: () => client.invalidateQueries({ queryKey: ["blog"] }),
  });

  const updateProduct = useMutation({
    mutationFn: (body: Product) =>
      api.put(`/blog/${body.id}`, body).then((res) => res.data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["blog"] });
      setEditingProduct(null);
    },
  });

  const handleSubmit = (values: any) => {
    createProduct.mutate(values);
  };

  const handleDelete = (id: string) => {
    deleteProduct.mutate(id);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    editForm.setFieldsValue(product);
  };

  const handleUpdate = (values: any) => {
    if (!editingProduct) return;
    updateProduct.mutate({ ...editingProduct, ...values });
  };

  return (
    <div className="container" style={{ maxWidth: 800, margin: "0 auto" }}>
      <Card title="Add Phone" style={{ marginBottom: 20 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ isDelivery: false }}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input placeholder="Enter phone model" />
          </Form.Item>

          <Form.Item
            label="Price"
            name="price"
            rules={[{ required: true, message: "Price is required" }]}
          >
            <InputNumber placeholder="Enter price" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Image URL"
            name="imageUrl"
            rules={[{ required: true, message: "Image URL is required" }]}
          >
            <Input placeholder="Enter image url" />
          </Form.Item>

          <Form.Item label="Memories" name="memories">
            <Select
              mode="multiple"
              placeholder="Select memories"
              options={memoryOptions.map((m) => ({ label: m, value: m }))}
            />
          </Form.Item>

          <Form.Item label="Delivery" name="isDelivery" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={createProduct.isPending}
          >
            Add Phone
          </Button>
        </Form>
      </Card>

      <Card title="Phones List">
        {isLoading ? (
          <p>Loading...</p>
        ) : (
          <List
            dataSource={data}
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button onClick={() => handleEdit(item)}>Edit</Button>,
                  <Popconfirm
                    title="Delete this phone?"
                    onConfirm={() => handleDelete(item.id)}
                  >
                    <Button danger>Delete</Button>
                  </Popconfirm>,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <img src={item.imageUrl} alt={item.title} width={50} />
                  }
                  title={`${item.title} - $${item.price}`}
                  description={
                    <>
                      <p>Memories: {item.memories.join(", ")}</p>
                      <p>
                        Delivery:{" "}
                        {item.isDelivery ? "Available" : "Not available"}
                      </p>
                    </>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Card>

      <Modal
        title="Edit Phone"
        open={!!editingProduct}
        onCancel={() => setEditingProduct(null)}
        footer={null}
      >
        <Form
          form={editForm}
          layout="vertical"
          onFinish={handleUpdate}
          initialValues={{ isDelivery: false }}
        >
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: "Title is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Price"
            name="price"
            rules={[{ required: true, message: "Price is required" }]}
          >
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Image URL"
            name="imageUrl"
            rules={[{ required: true, message: "Image URL is required" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item label="Memories" name="memories">
            <Select
              mode="multiple"
              options={memoryOptions.map((m) => ({ label: m, value: m }))}
            />
          </Form.Item>

          <Form.Item label="Delivery" name="isDelivery" valuePropName="checked">
            <Switch />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={updateProduct.isPending}
          >
            Save Changes
          </Button>
        </Form>
      </Modal>
    </div>
  );
};

export default memo(Phones);
